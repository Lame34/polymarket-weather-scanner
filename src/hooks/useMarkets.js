import { useState, useEffect, useCallback } from 'react';
import { findCity, usesFahrenheit } from '../constants/cities';
import { fetchWeatherMarkets } from '../services/polymarket';
import { fetchForecast } from '../services/openmeteo';
import { fetchNWSForecast } from '../services/nws';
import { analyzeMarket } from '../services/analyzer';
import { parseMarketQuestion, getDaysAhead } from '../utils/parser';
import { logPrediction } from '../services/accuracy';

export function useMarkets() {
  const [markets, setMarkets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [stats, setStats] = useState({
    totalMarkets: 0,
    opportunities: 0,
    totalVolume: 0,
    avgEdge: 0,
    strongBuys: 0,
  });

  const fetchAndAnalyze = useCallback(async () => {
    setLoading(true);
    setError(null);

    const startTime = Date.now();
    let apiCalls = 0;

    try {
      // ========== ÉTAPE 1 : Récupérer les marchés Polymarket ==========
      console.log('[useMarkets] Fetching real markets from Polymarket...');
      apiCalls++;

      const rawMarkets = await fetchWeatherMarkets();

      if (!rawMarkets || rawMarkets.length === 0) {
        console.warn('[useMarkets] No weather markets found on Polymarket');
        setMarkets([]);
        setStats({ totalMarkets: 0, opportunities: 0, totalVolume: 0, avgEdge: 0, strongBuys: 0 });
        setLastUpdate(new Date());
        return;
      }

      console.log(`[useMarkets] Processing ${rawMarkets.length} markets...`);

      // ========== ÉTAPE 2 : Parser et enrichir chaque marché ==========
      const enrichedMarkets = [];
      const forecastCache = {}; // Cache pour éviter les appels dupliqués

      for (const market of rawMarkets) {
        // Parser la question pour extraire ville et date
        const parsed = parseMarketQuestion(market.question);

        if (!parsed) {
          console.warn(`[useMarkets] Could not parse: "${market.question}"`);
          continue;
        }

        // Trouver la ville
        const city = findCity(parsed.cityName);

        if (!city) {
          console.warn(`[useMarkets] Unknown city: "${parsed.cityName}"`);
          continue;
        }

        // Calculer les jours d'avance
        const daysAhead = getDaysAhead(parsed.month, parsed.day);

        // ========== ÉTAPE 3 : Récupérer les prévisions météo ==========
        let forecast;

        if (forecastCache[city.name]) {
          forecast = forecastCache[city.name].getDay(daysAhead);
        } else {
          apiCalls++;

          // Fetch Open-Meteo + NWS (US only) in parallel
          const fetchPromises = [fetchForecast(city, daysAhead + 1)];
          if (city.country === 'US') {
            apiCalls++;
            fetchPromises.push(fetchNWSForecast(city, daysAhead + 1));
          }

          const results = await Promise.all(fetchPromises);
          const openMeteoData = results[0];
          const nwsData = results[1] || null;

          // Merge NWS into Open-Meteo ensemble for US cities
          const forecastData = mergeForecasts(openMeteoData, nwsData);

          if (forecastData) {
            forecastCache[city.name] = forecastData;
            forecast = forecastData.getDay(daysAhead);
          }
        }

        if (!forecast) {
          console.warn(`[useMarkets] No forecast for ${city.name}`);
          continue;
        }

        // ========== ÉTAPE 4 : Analyser l'opportunité ==========
        const predictedTemp = forecast.tempMax;

        const normalized = {
          id: market.id,
          question: market.question,
          outcomes: market.outcomes,
          outcomePrices: Array.isArray(market.outcomePrices)
            ? market.outcomePrices.map(p => parseFloat(p))
            : [],
          volume: parseFloat(market.volume || 0),
        };

        const forecastForAnalyzer = {
          tempMax: predictedTemp,
          tempMin: forecast.tempMin,
          ensemble: forecast.ensemble || null,
        };

        const targetDate = getTargetDate(parsed.month, parsed.day);
        const analysis = analyzeMarket(normalized, forecastForAnalyzer, city, targetDate);

        const enrichedMarket = {
          id: market.id,
          raw: market,
          normalized,
          parsed,
          city,
          targetDate,
          daysAhead,
          forecast: {
            tempMax: predictedTemp,
            tempMin: forecast.tempMin,
            unit: forecast.unit || (usesFahrenheit(city.country) ? 'F' : 'C'),
            // Include model details for the expandable panel
            models: forecast.models || [],
            ensemble: forecast.ensemble || null,
          },
          analysis,
        };

        enrichedMarkets.push(enrichedMarket);

        // Log prediction for accuracy tracking
        if (analysis) {
          logPrediction(enrichedMarket, analysis, forecast);
        }
      }

      // ========== ÉTAPE 5 : Trier par edge décroissant ==========
      const sorted = enrichedMarkets
        .filter(m => m.analysis !== null)
        .sort((a, b) => (b.analysis?.edge || -999) - (a.analysis?.edge || -999));

      // Calculer les stats
      const totalVolume = sorted.reduce((sum, m) => sum + (m.normalized?.volume || 0), 0);
      const opportunities = sorted.filter(m => m.analysis?.edge >= 0.10).length;
      const strongBuys = sorted.filter(m => m.analysis?.signal?.label === 'ACHAT FORT').length;
      const avgEdge = sorted.length > 0
        ? sorted.reduce((sum, m) => sum + (m.analysis?.edge || 0), 0) / sorted.length
        : 0;

      const duration = Date.now() - startTime;
      console.log(`[useMarkets] Done! ${sorted.length} markets analyzed in ${duration}ms (${apiCalls} API calls)`);

      setMarkets(sorted);
      setStats({
        totalMarkets: sorted.length,
        opportunities,
        totalVolume,
        avgEdge,
        strongBuys,
      });
      setLastUpdate(new Date());

    } catch (err) {
      console.error('[useMarkets] Error:', err);
      setError(err.message || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchAndAnalyze();
  }, [fetchAndAnalyze]);

  return {
    markets,
    loading,
    error,
    lastUpdate,
    stats,
    refresh: fetchAndAnalyze,
  };
}

/**
 * Merge Open-Meteo and NWS forecasts
 * NWS values are added as an extra model in the ensemble
 */
function mergeForecasts(openMeteoData, nwsData) {
  if (!openMeteoData) return nwsData;
  if (!nwsData) return openMeteoData;

  // Build a date→NWS forecast lookup
  const nwsByDate = {};
  for (const day of nwsData.forecasts) {
    nwsByDate[day.date] = day;
  }

  // Merge NWS into each Open-Meteo day
  const mergedForecasts = openMeteoData.forecasts.map(day => {
    const nwsDay = nwsByDate[day.date];
    if (!nwsDay) return day;

    // Add NWS as an extra model
    const models = [...(day.models || []), ...nwsDay.models];

    // Recalculate ensemble stats with NWS included
    const allValuesC = models.map(m => m.valueC);
    if (allValuesC.length < 2) return { ...day, models };

    const mean = allValuesC.reduce((a, b) => a + b, 0) / allValuesC.length;
    const sorted = [...allValuesC].sort((a, b) => a - b);
    const median = sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[Math.floor(sorted.length / 2)];
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const variance = allValuesC.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / allValuesC.length;
    const stdDev = Math.sqrt(variance);
    const cv = Math.abs(mean) > 0.1 ? stdDev / Math.abs(mean) : stdDev;
    const agreement = Math.max(0, Math.min(1, 1 - cv));

    const usesF = day.unit === 'F';
    const toDisplay = (c) => usesF ? c * 1.8 + 32 : c;

    // Preserve ensemble API fields from Open-Meteo if available
    const origEnsemble = day.ensemble || {};

    // NWS cross-validation: detect divergence
    const nwsModel = nwsDay.models[0];
    const openMeteoMedianC = day.tempMaxC;
    let nwsDivergence = null;
    if (nwsModel && openMeteoMedianC !== undefined) {
      const nwsC = nwsModel.valueC;
      const diff = Math.abs(nwsC - openMeteoMedianC);
      nwsDivergence = {
        diff: Math.round(diff * 10) / 10,
        nwsValue: nwsC,
        openMeteoValue: openMeteoMedianC,
        // High divergence (>3°C) = models disagree → less reliable
        isHigh: diff > 3,
      };
      if (nwsDivergence.isHigh) {
        console.warn(`[NWS] High divergence for ${day.date}: NWS=${nwsC.toFixed(1)}°C vs OM=${openMeteoMedianC.toFixed(1)}°C (Δ${diff.toFixed(1)}°)`);
      }
    }

    return {
      ...day,
      models,
      nwsDivergence,
      ensemble: {
        mean: Math.round(toDisplay(mean) * 10) / 10,
        median: Math.round(toDisplay(median) * 10) / 10,
        min: Math.round(toDisplay(min) * 10) / 10,
        max: Math.round(toDisplay(max) * 10) / 10,
        range: usesF ? (max - min) * 1.8 : max - min,
        // Prefer ensemble API stdDev (100+ members) over deterministic model stdDev
        stdDev: origEnsemble.hasEnsemble ? origEnsemble.stdDev : (usesF ? stdDev * 1.8 : stdDev),
        agreement: nwsDivergence?.isHigh ? agreement * 0.8 : agreement,
        members: allValuesC.length,
        totalMembers: origEnsemble.totalMembers || allValuesC.length,
        hasEnsemble: origEnsemble.hasEnsemble || false,
      },
    };
  });

  return {
    ...openMeteoData,
    source: 'multi-model-consensus+nws',
    forecasts: mergedForecasts,
    getDay: (index) => mergedForecasts[Math.min(index, mergedForecasts.length - 1)],
  };
}

// Helper pour créer une date à partir de mois/jour
function getTargetDate(month, day) {
  const months = {
    january: 0, jan: 0,
    february: 1, feb: 1,
    march: 2, mar: 2,
    april: 3, apr: 3,
    may: 4,
    june: 5, jun: 5,
    july: 6, jul: 6,
    august: 7, aug: 7,
    september: 8, sep: 8, sept: 8,
    october: 9, oct: 9,
    november: 10, nov: 10,
    december: 11, dec: 11,
  };

  const monthIndex = months[month?.toLowerCase()];
  if (monthIndex === undefined) return new Date();

  const now = new Date();
  let year = now.getFullYear();
  let target = new Date(year, monthIndex, day);

  if (target < now) {
    target.setFullYear(year + 1);
  }

  return target;
}
