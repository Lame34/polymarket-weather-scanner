import { CONFIG } from '../constants/config';
import { usesFahrenheit } from '../constants/cities';
import { celsiusToFahrenheit } from '../utils/temperature';

/**
 * Multi-model weather forecasting
 *
 * Deterministic models (daily max via Open-Meteo forecast API):
 *   GFS, ICON, GEM, ECMWF, JMA, Météo-France, HRRR (US short-term)
 *
 * Ensemble models (hourly via Open-Meteo ensemble API):
 *   ECMWF IFS (50 members), GFS GEFS (30 members), ICON EPS (39 members)
 *   = ~119 ensemble members → reliable probability distributions
 *
 * The ensemble members give us a TRUE stdDev for CDF-based confidence.
 * Without them, we only had 6 deterministic values which is too few.
 */

const OPEN_METEO_API = 'https://api.open-meteo.com/v1/forecast';
const ECMWF_API = 'https://api.open-meteo.com/v1/ecmwf';
const GFS_API = 'https://api.open-meteo.com/v1/gfs';

// IMPORTANT: Ensemble API uses a different subdomain!
const ENSEMBLE_API = 'https://ensemble-api.open-meteo.com/v1/ensemble';

// Deterministic models (via forecast API)
const MODELS = [
  'gfs_seamless',
  'icon_seamless',
  'gem_seamless',
  'jma_seamless',
  'meteofrance_seamless',
  'ecmwf_aifs025',        // ECMWF AI model — rivals IFS, 8x faster
];

// Model accuracy weights for weighted median
// Based on empirical accuracy rankings (ECMWF > ICON > GFS > others)
const MODEL_WEIGHTS = {
  'ECMWF': 1.0,
  'ECMWF AIFS': 0.95,  // AI model — very accurate, slight discount vs IFS
  'GFS (US)': 0.85,
  'ICON (DE)': 0.90,
  'GEM (CA)': 0.75,
  'JMA (JP)': 0.70,
  'MétéoFR': 0.80,
  'HRRR (US)': 0.95,
  'NWS': 0.90,         // NWS official — high accuracy US
};

// Ensemble model IDs for the ensemble API
// Key format in response: temperature_2m_member{NN}_{suffix}
const ENSEMBLE_MODEL_IDS = ['ecmwf_ifs025', 'icon_seamless', 'ncep_gefs025'];

/**
 * Fetch forecasts from all models and calculate consensus
 */
export async function fetchForecast(city, daysAhead = 7) {
  console.log(`[Weather] Fetching multi-model forecast for ${city.name}...`);

  try {
    // Build parallel fetch list
    const fetchPromises = [
      fetchMultiModel(city, daysAhead),
      fetchECMWF(city, daysAhead),
      fetchEnsemble(city, daysAhead),
    ];

    // Add HRRR for US cities with short-term markets
    const isUS = city.country === 'US';
    if (isUS && daysAhead <= 3) {
      fetchPromises.push(fetchGFSHRRR(city));
    }

    const results = await Promise.all(fetchPromises);
    const [multiModelData, ecmwfData, ensembleData, hrrrData] = results;

    if (!multiModelData && !ecmwfData) {
      console.error(`[Weather] All sources failed for ${city.name}`);
      return null;
    }

    // Combine and process forecasts
    const forecasts = processMultiModelForecasts(
      city, multiModelData, ecmwfData, ensembleData, hrrrData
    );

    if (!forecasts || forecasts.length === 0) {
      return null;
    }

    const ens = forecasts[0]?.ensemble;
    console.log(
      `[Weather] ${city.name}: ${forecasts.length} days, ${forecasts[0]?.models?.length || 0} models` +
      (ens?.hasEnsemble ? `, ensemble ${ens.totalMembers} members` : ', NO ensemble') +
      (hrrrData ? ', +HRRR' : '')
    );

    return {
      city: city.name,
      forecasts,
      source: 'multi-model-consensus',
      getDay: (index) => forecasts[Math.min(index, forecasts.length - 1)],
    };

  } catch (error) {
    console.error(`[Weather] Error fetching forecast for ${city.name}:`, error);
    return null;
  }
}

/**
 * Fetch from Open-Meteo multi-model endpoint
 */
async function fetchMultiModel(city, daysAhead) {
  try {
    const params = new URLSearchParams({
      latitude: city.lat,
      longitude: city.lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      timezone: city.tz || 'auto',
      forecast_days: Math.min(daysAhead + 1, 16),
      models: MODELS.join(','),
    });

    const res = await fetch(`${OPEN_METEO_API}?${params}`);
    if (!res.ok) return null;

    return await res.json();
  } catch (e) {
    console.warn('[Weather] Multi-model fetch failed:', e.message);
    return null;
  }
}

/**
 * Fetch from ECMWF endpoint (separate because it's premium data)
 */
async function fetchECMWF(city, daysAhead) {
  try {
    const params = new URLSearchParams({
      latitude: city.lat,
      longitude: city.lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      timezone: city.tz || 'auto',
      forecast_days: Math.min(daysAhead + 1, 10),
    });

    const res = await fetch(`${ECMWF_API}?${params}`);
    if (!res.ok) return null;

    return await res.json();
  } catch (e) {
    console.warn('[Weather] ECMWF fetch failed:', e.message);
    return null;
  }
}

/**
 * Fetch ensemble data (ECMWF 50 + GFS 30 + ICON 39 = ~119 members)
 *
 * IMPORTANT:
 * - URL is ensemble-api.open-meteo.com (NOT api.open-meteo.com/v1/ensemble)
 * - Only hourly data available (no daily) — we compute daily max ourselves
 * - Member keys: temperature_2m_member{NN}_{model_suffix}
 */
async function fetchEnsemble(city, daysAhead) {
  try {
    const params = new URLSearchParams({
      latitude: city.lat,
      longitude: city.lon,
      hourly: 'temperature_2m',
      timezone: city.tz || 'auto',
      forecast_days: Math.min(daysAhead + 1, 10),
      models: ENSEMBLE_MODEL_IDS.join(','),
    });

    const res = await fetch(`${ENSEMBLE_API}?${params}`);
    if (!res.ok) {
      console.warn(`[Weather] Ensemble API returned ${res.status}`);
      return null;
    }

    return await res.json();
  } catch (e) {
    console.warn('[Weather] Ensemble fetch failed:', e.message);
    return null;
  }
}

/**
 * Fetch GFS+HRRR for US cities (3km resolution, hourly updates)
 */
async function fetchGFSHRRR(city) {
  try {
    const params = new URLSearchParams({
      latitude: city.lat,
      longitude: city.lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      timezone: city.tz || 'auto',
      forecast_days: 3,
    });

    const res = await fetch(`${GFS_API}?${params}`);
    if (!res.ok) return null;

    return await res.json();
  } catch (e) {
    console.warn('[Weather] GFS+HRRR fetch failed:', e.message);
    return null;
  }
}

/**
 * Extract daily max temperature for each ensemble member for a given date.
 * The ensemble API returns hourly data — we take the max of all hours in the day.
 *
 * Returns array of daily max values in °C (one per member).
 */
function extractEnsembleDailyMaxes(ensembleData, targetDate) {
  if (!ensembleData?.hourly?.time) return [];

  const times = ensembleData.hourly.time;

  // Find hour indices for the target date
  const dayHourIndices = [];
  for (let i = 0; i < times.length; i++) {
    if (times[i].startsWith(targetDate)) {
      dayHourIndices.push(i);
    }
  }

  if (dayHourIndices.length === 0) return [];

  // Find all member keys (temperature_2m_member{NN}_{suffix})
  const memberKeys = Object.keys(ensembleData.hourly).filter(k =>
    k.startsWith('temperature_2m_member')
  );

  const dailyMaxes = [];
  for (const key of memberKeys) {
    const hourlyVals = dayHourIndices
      .map(i => ensembleData.hourly[key][i])
      .filter(v => v !== null && v !== undefined && !isNaN(v));

    if (hourlyVals.length >= 12) { // Need at least half a day of data
      dailyMaxes.push(Math.max(...hourlyVals));
    }
  }

  return dailyMaxes;
}

/**
 * Compute weighted median from an array of {value, weight} pairs.
 * More accurate than simple median when model qualities differ.
 */
function weightedMedian(items) {
  if (items.length === 0) return 0;
  if (items.length === 1) return items[0].value;

  // Sort by value
  const sorted = [...items].sort((a, b) => a.value - b.value);
  const totalWeight = sorted.reduce((sum, item) => sum + item.weight, 0);
  const halfWeight = totalWeight / 2;

  let cumWeight = 0;
  for (let i = 0; i < sorted.length; i++) {
    cumWeight += sorted[i].weight;
    if (cumWeight >= halfWeight) {
      return sorted[i].value;
    }
  }

  return sorted[sorted.length - 1].value;
}

/**
 * Process and combine forecasts from all models
 */
function processMultiModelForecasts(city, multiModelData, ecmwfData, ensembleData = null, hrrrData = null) {
  const usesF = usesFahrenheit(city.country);

  // Get the dates array from the first available source
  const dates = multiModelData?.daily?.time || ecmwfData?.daily?.time;
  if (!dates) return null;

  const forecasts = [];

  for (let dayIndex = 0; dayIndex < dates.length; dayIndex++) {
    const date = dates[dayIndex];
    const modelValues = [];
    const modelDetails = [];

    // Collect values from all models in multiModelData
    if (multiModelData?.daily) {
      for (const model of MODELS) {
        const key = `temperature_2m_max_${model}`;
        const value = multiModelData.daily[key]?.[dayIndex];

        if (value !== null && value !== undefined && !isNaN(value)) {
          modelValues.push(value);
          modelDetails.push({
            name: getModelDisplayName(model),
            value: value,
          });
        }
      }
    }

    // Add ECMWF value
    if (ecmwfData?.daily?.temperature_2m_max) {
      const ecmwfValue = ecmwfData.daily.temperature_2m_max[dayIndex];
      if (ecmwfValue !== null && ecmwfValue !== undefined && !isNaN(ecmwfValue)) {
        modelValues.push(ecmwfValue);
        modelDetails.push({ name: 'ECMWF', value: ecmwfValue });
      }
    }

    // Add HRRR value if available (US short-term)
    if (hrrrData?.daily?.temperature_2m_max) {
      const hrrrValue = hrrrData.daily.temperature_2m_max[dayIndex];
      if (hrrrValue !== null && hrrrValue !== undefined && !isNaN(hrrrValue)) {
        modelValues.push(hrrrValue);
        modelDetails.push({ name: 'HRRR (US)', value: hrrrValue });
      }
    }

    if (modelValues.length === 0) {
      continue;
    }

    // === Weighted median for primary prediction ===
    // ECMWF gets more weight than JMA (accuracy-based)
    const weightedItems = modelDetails.map(m => ({
      value: m.value,
      weight: MODEL_WEIGHTS[m.name] || 0.75,
    }));
    const wMedian = weightedMedian(weightedItems);

    // Simple stats for display
    const mean = modelValues.reduce((a, b) => a + b, 0) / modelValues.length;
    const sorted = [...modelValues].sort((a, b) => a - b);
    const min = sorted[0];
    const max = sorted[sorted.length - 1];
    const range = max - min;

    const modelVariance = modelValues.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / modelValues.length;
    const modelStdDev = Math.sqrt(modelVariance);

    // Use weighted median as primary prediction
    const tempMaxC = wMedian;
    const tempMax = usesF ? celsiusToFahrenheit(tempMaxC) : tempMaxC;

    // Model agreement score
    const cv = Math.abs(mean) > 0.1 ? modelStdDev / Math.abs(mean) : modelStdDev;
    const agreement = Math.max(0, Math.min(1, 1 - cv));

    // === Extract ensemble members for precise probability distribution ===
    const ensembleMembers = extractEnsembleDailyMaxes(ensembleData, date);

    // Use ensemble stats if we have enough members (much more reliable than 6 models)
    let stdDev = modelStdDev;
    let ensembleMean = mean;
    let ensembleMedianVal = wMedian;
    let totalMembers = modelValues.length;
    const hasEnsemble = ensembleMembers.length >= 20;

    if (hasEnsemble) {
      const eMean = ensembleMembers.reduce((a, b) => a + b, 0) / ensembleMembers.length;
      const eSorted = [...ensembleMembers].sort((a, b) => a - b);
      const eMedian = eSorted.length % 2 === 0
        ? (eSorted[eSorted.length / 2 - 1] + eSorted[eSorted.length / 2]) / 2
        : eSorted[Math.floor(eSorted.length / 2)];
      const eVariance = ensembleMembers.reduce((sum, v) => sum + Math.pow(v - eMean, 2), 0) / ensembleMembers.length;
      stdDev = Math.sqrt(eVariance);
      ensembleMean = eMean;
      ensembleMedianVal = eMedian;
      totalMembers = ensembleMembers.length;
    }

    forecasts.push({
      date,
      tempMax: Math.round(tempMax * 10) / 10,
      tempMaxC: Math.round(tempMaxC * 10) / 10,
      unit: usesF ? 'F' : 'C',

      models: modelDetails.map(m => ({
        name: m.name,
        value: usesF ? celsiusToFahrenheit(m.value) : m.value,
        valueC: m.value,
      })),

      ensemble: {
        mean: usesF ? celsiusToFahrenheit(ensembleMean) : ensembleMean,
        median: usesF ? celsiusToFahrenheit(ensembleMedianVal) : ensembleMedianVal,
        min: usesF ? celsiusToFahrenheit(min) : min,
        max: usesF ? celsiusToFahrenheit(max) : max,
        range: usesF ? range * 1.8 : range,
        stdDev: usesF ? stdDev * 1.8 : stdDev,
        agreement,
        members: modelValues.length,
        totalMembers,
        hasEnsemble,
      },
    });
  }

  return forecasts;
}

/**
 * Get human-readable model name
 */
function getModelDisplayName(model) {
  const names = {
    'gfs_seamless': 'GFS (US)',
    'icon_seamless': 'ICON (DE)',
    'gem_seamless': 'GEM (CA)',
    'jma_seamless': 'JMA (JP)',
    'meteofrance_seamless': 'MétéoFR',
    'ecmwf_aifs025': 'ECMWF AIFS',
  };
  return names[model] || model;
}

/**
 * Fetch forecasts for multiple cities in parallel
 */
export async function fetchMultipleForecasts(cities, daysAhead = 7) {
  const results = await Promise.allSettled(
    cities.map(city => fetchForecast(city, daysAhead))
  );

  const forecasts = {};
  results.forEach((result, index) => {
    if (result.status === 'fulfilled' && result.value) {
      forecasts[cities[index].name] = result.value;
    }
  });

  return forecasts;
}
