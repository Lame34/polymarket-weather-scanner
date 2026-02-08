import { getSignal, BASE_CONFIDENCE } from '../constants/thresholds';
import { parseBracket, detectUnit } from '../utils/parser';
import { celsiusToFahrenheit, fahrenheitToCelsius } from '../utils/temperature';
import { usesFahrenheit } from '../constants/cities';

/**
 * Approximate normal CDF using error function
 * Used to calculate probability from ensemble statistics
 */
function normalCDF(z) {
  // Approximation of the error function
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = z < 0 ? -1 : 1;
  z = Math.abs(z) / Math.sqrt(2);

  const t = 1.0 / (1.0 + p * z);
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-z * z);

  return 0.5 * (1.0 + sign * y);
}

/**
 * Analyze a market against weather forecast
 *
 * NOTE: forecast.tempMax is expected to already be in the correct unit
 * (Fahrenheit for US cities, Celsius for others) as converted by openmeteo.js
 */
export function analyzeMarket(market, forecast, city, targetDateOrDaysAhead) {
  if (!market || !forecast || !city) {
    return null;
  }

  const { outcomes, outcomePrices } = market;
  if (!outcomes || !outcomePrices || outcomes.length === 0) {
    return null;
  }

  // forecast.tempMax is already in the city's native unit (F or C)
  const predictedTemp = forecast.tempMax;
  if (predictedTemp === undefined || predictedTemp === null) {
    return null;
  }

  const isFahrenheit = usesFahrenheit(city.country);

  // Detect unit from market outcomes
  const detectedUnit = outcomes.length > 0 ? detectUnit(outcomes[0]) : (isFahrenheit ? 'F' : 'C');

  // Convert prediction to match market bracket unit if they differ
  let tempForComparison = predictedTemp;
  if (detectedUnit === 'C' && isFahrenheit) {
    // Market uses Celsius but our prediction is in Fahrenheit
    tempForComparison = fahrenheitToCelsius(predictedTemp);
  } else if (detectedUnit === 'F' && !isFahrenheit) {
    // Market uses Fahrenheit but our prediction is in Celsius
    tempForComparison = celsiusToFahrenheit(predictedTemp);
  }

  // Find matching bracket
  const matchingBracket = findMatchingBracket(outcomes, tempForComparison);
  if (!matchingBracket) {
    return null;
  }

  const { index, bracketMin, bracketMax, bracketMid } = matchingBracket;
  const marketPrice = parseFloat(outcomePrices[index]);

  if (isNaN(marketPrice) || marketPrice === undefined || marketPrice === null) {
    return null;
  }

  // Calculate days ahead - accept either a number or a Date
  let daysAhead;
  if (typeof targetDateOrDaysAhead === 'number') {
    daysAhead = targetDateOrDaysAhead;
  } else if (targetDateOrDaysAhead instanceof Date) {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(targetDateOrDaysAhead);
    target.setHours(0, 0, 0, 0);
    daysAhead = Math.max(0, Math.round((target - now) / (1000 * 60 * 60 * 24)));
  } else {
    daysAhead = 0;
  }

  // Calculate confidence using multi-model ensemble data
  let confidence;
  let modelAgreement = null;
  const ensemble = forecast.ensemble;

  if (ensemble && ensemble.stdDev !== undefined && ensemble.members >= 3) {
    // Convert ensemble values to match bracket unit if needed
    let ensembleMean = ensemble.median || ensemble.mean;
    let ensembleStdDev = ensemble.stdDev || 1;

    if (detectedUnit === 'C' && isFahrenheit) {
      ensembleMean = fahrenheitToCelsius(ensembleMean);
      ensembleStdDev = ensemble.stdDev / 1.8;
    } else if (detectedUnit === 'F' && !isFahrenheit) {
      ensembleMean = celsiusToFahrenheit(ensembleMean);
      ensembleStdDev = ensemble.stdDev * 1.8;
    }

    // StdDev floor: scales with bracket width (avoid overconfidence with tiny spread)
    const bracketWidth = bracketMax - bracketMin;
    const stdDevFloor = Math.max(0.3, bracketWidth * 0.25);
    ensembleStdDev = Math.max(ensembleStdDev, stdDevFloor);

    // Z-scores for bracket boundaries
    const zMin = (bracketMin - ensembleMean) / ensembleStdDev;
    const zMax = (bracketMax - ensembleMean) / ensembleStdDev;

    // Probability from normal distribution
    const cdfMin = normalCDF(zMin);
    const cdfMax = normalCDF(zMax);
    confidence = Math.max(0.02, Math.min(0.95, cdfMax - cdfMin));

    // Factor in model agreement (0-1 scale)
    modelAgreement = ensemble.agreement || 0.5;

    // If we have true ensemble data (100+ members), trust the CDF more
    const hasEnsemble = ensemble.hasEnsemble || false;
    if (hasEnsemble) {
      // With real ensemble: lighter agreement factor (CDF is already reliable)
      const agreementFactor = 0.85 + (modelAgreement * 0.15);
      confidence = confidence * agreementFactor;
    } else {
      // Without ensemble: heavier agreement factor (CDF from 6 models is rough)
      const agreementFactor = 0.7 + (modelAgreement * 0.3);
      confidence = confidence * agreementFactor;
    }

    // Time decay: non-linear (short-term much more reliable)
    let daysPenalty;
    if (daysAhead <= 1) {
      daysPenalty = 0; // J+0/J+1: no penalty
    } else if (daysAhead <= 3) {
      daysPenalty = (daysAhead - 1) * 0.01; // J+2/J+3: 1-2%
    } else {
      daysPenalty = 0.02 + (daysAhead - 3) * 0.025; // J+4+: accelerating
    }
    confidence = confidence * (1 - daysPenalty);

    // Cap confidence based on total ensemble members
    const totalMembers = ensemble.totalMembers || ensemble.members;
    const modelCap = Math.min(0.95, 0.5 + (totalMembers * 0.004)); // 50 members → 0.70, 120 → 0.98
    confidence = Math.min(confidence, modelCap);

    // Edge penalty: prediction close to bracket boundary = higher risk of wrong bracket
    if (bracketWidth > 0) {
      const distToMin = Math.abs(tempForComparison - bracketMin);
      const distToMax = Math.abs(tempForComparison - bracketMax);
      const distToEdge = Math.min(distToMin, distToMax);
      const edgeRatio = distToEdge / (bracketWidth / 2); // 0 = at edge, 1 = at center
      if (edgeRatio < 0.3) {
        // Within 30% of bracket edge: penalize up to 15%
        const edgePenalty = (1 - edgeRatio / 0.3) * 0.15;
        confidence = confidence * (1 - edgePenalty);
      }
    }

  } else {
    // Fallback: no ensemble data
    confidence = BASE_CONFIDENCE[Math.min(daysAhead, 7)] || 0.30;

    const bracketWidth = bracketMax - bracketMin;
    if (bracketWidth > 0) {
      const distanceFromCenter = Math.abs(tempForComparison - bracketMid) / (bracketWidth / 2);
      const edgePenalty = Math.min(distanceFromCenter * 0.15, 0.15);
      confidence = confidence * (1 - edgePenalty);
    }
  }

  // Calculate edge
  const edge = confidence - marketPrice;

  // Calculate potential return (net of fees)
  const POLYMARKET_FEE = 0.02;
  const grossROI = edge > 0 && marketPrice > 0
    ? ((1 / marketPrice) - 1) * 100
    : 0;
  const potentialReturn = Math.max(0, grossROI - (POLYMARKET_FEE * 100));

  // Kelly Criterion for position sizing recommendation
  let kellyFraction = 0;
  if (edge > 0 && marketPrice > 0 && marketPrice < 1) {
    const impliedOdds = (1 / marketPrice) - 1;
    const ourProbability = marketPrice + edge;
    const lossProbability = 1 - ourProbability;
    const fullKelly = (ourProbability * impliedOdds - lossProbability) / impliedOdds;
    // Quarter Kelly for safety
    kellyFraction = Math.max(0, Math.min(fullKelly * 0.25, 0.05));
  }

  // Probability distribution across ALL brackets
  const bracketDistribution = calculateBracketDistribution(
    outcomes, ensemble, detectedUnit, isFahrenheit
  );

  return {
    bracketIndex: index,
    bracket: outcomes[index],
    bracketMin,
    bracketMax,
    bracketMid,
    predictedTemp: tempForComparison,
    predictedTempNative: predictedTemp,
    marketPrice,
    confidence,
    edge,
    signal: getSignal(edge),
    potentialReturn,
    kellyFraction,
    bracketDistribution,
    daysAhead,
    unit: detectedUnit,
    modelAgreement,
    hasEnsemble: ensemble?.hasEnsemble || false,
  };
}

/**
 * Find the bracket that matches a temperature.
 * Prefers the NARROWEST matching bracket (most specific).
 * e.g. with temp=2.8°C, "3°C" (range=1) wins over "0°C or higher" (range=15).
 */
export function findMatchingBracket(outcomes, temp) {
  let bestMatch = null;
  let bestRange = Infinity;

  for (let i = 0; i < outcomes.length; i++) {
    const parsed = parseBracket(outcomes[i]);
    if (!parsed) continue;

    if (temp >= parsed.min && temp <= parsed.max) {
      const range = parsed.max - parsed.min;
      if (range < bestRange) {
        bestRange = range;
        bestMatch = {
          index: i,
          bracketMin: parsed.min,
          bracketMax: parsed.max,
          bracketMid: parsed.mid,
        };
      }
    }
  }

  if (bestMatch) return bestMatch;

  // If no exact match, find the closest bracket but only if within a reasonable range
  // Max tolerance: 3 degrees (prevents showing "60-61°F" when forecast is 35°F)
  const MAX_DISTANCE = 3;
  let closestIndex = -1;
  let closestDistance = Infinity;

  for (let i = 0; i < outcomes.length; i++) {
    const parsed = parseBracket(outcomes[i]);
    if (!parsed) continue;

    const distance = Math.min(
      Math.abs(temp - parsed.min),
      Math.abs(temp - parsed.max)
    );

    if (distance < closestDistance) {
      closestDistance = distance;
      closestIndex = i;
    }
  }

  if (closestIndex >= 0 && closestDistance <= MAX_DISTANCE) {
    const parsed = parseBracket(outcomes[closestIndex]);
    return {
      index: closestIndex,
      bracketMin: parsed.min,
      bracketMax: parsed.max,
      bracketMid: parsed.mid,
    };
  }

  return null;
}

/**
 * Calculate probability distribution across ALL brackets
 * Returns array of { bracket, probability, marketPrice, edge } for each outcome
 */
function calculateBracketDistribution(outcomes, ensemble, detectedUnit, isFahrenheit) {
  if (!ensemble || !ensemble.stdDev || !outcomes || outcomes.length === 0) {
    return null;
  }

  let ensembleMean = ensemble.median || ensemble.mean;
  let ensembleStdDev = ensemble.stdDev || 1;

  if (detectedUnit === 'C' && isFahrenheit) {
    ensembleMean = fahrenheitToCelsius(ensembleMean);
    ensembleStdDev = ensemble.stdDev / 1.8;
  } else if (detectedUnit === 'F' && !isFahrenheit) {
    ensembleMean = celsiusToFahrenheit(ensembleMean);
    ensembleStdDev = ensemble.stdDev * 1.8;
  }

  ensembleStdDev = Math.max(ensembleStdDev, 0.3);

  const distribution = [];
  for (let i = 0; i < outcomes.length; i++) {
    const parsed = parseBracket(outcomes[i]);
    if (!parsed) continue;

    const zMin = (parsed.min - ensembleMean) / ensembleStdDev;
    const zMax = (parsed.max - ensembleMean) / ensembleStdDev;
    const probability = Math.max(0.001, normalCDF(zMax) - normalCDF(zMin));

    distribution.push({
      index: i,
      bracket: outcomes[i],
      probability: Math.round(probability * 1000) / 1000,
    });
  }

  return distribution;
}

/**
 * Analyze multiple markets
 */
export function analyzeMarkets(markets, forecasts, cities) {
  const results = [];

  for (const market of markets) {
    const analysis = analyzeMarket(
      market.normalized,
      market.forecast,
      market.city,
      market.targetDate
    );

    if (analysis) {
      results.push({
        ...market,
        analysis,
      });
    }
  }

  // Sort by edge (descending)
  results.sort((a, b) => (b.analysis?.edge || 0) - (a.analysis?.edge || 0));

  return results;
}

/**
 * Get top opportunities (edge > threshold)
 */
export function getTopOpportunities(analyzedMarkets, minEdge = 0.10) {
  return analyzedMarkets.filter(m =>
    m.analysis && m.analysis.edge >= minEdge
  );
}

/**
 * Calculate aggregate stats
 */
export function calculateStats(analyzedMarkets) {
  const totalMarkets = analyzedMarkets.length;
  const opportunities = analyzedMarkets.filter(m =>
    m.analysis && m.analysis.edge >= 0.10
  ).length;

  const totalVolume = analyzedMarkets.reduce((sum, m) =>
    sum + (m.normalized?.volume || 0), 0
  );

  const avgEdge = analyzedMarkets.length > 0
    ? analyzedMarkets.reduce((sum, m) =>
        sum + (m.analysis?.edge || 0), 0
      ) / analyzedMarkets.length
    : 0;

  const strongBuys = analyzedMarkets.filter(m =>
    m.analysis?.signal?.label === 'STRONG BUY'
  ).length;

  return {
    totalMarkets,
    opportunities,
    totalVolume,
    avgEdge,
    strongBuys,
  };
}
