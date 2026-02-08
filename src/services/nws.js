import { usesFahrenheit } from '../constants/cities';
import { celsiusToFahrenheit } from '../utils/temperature';

/**
 * National Weather Service (NWS) API
 *
 * - USA only, free, unlimited (with User-Agent)
 * - Very high accuracy for short-term (J+0 to J+7)
 * - Two-step: get grid point → get forecast data
 * - Returns raw grid data in Celsius
 *
 * Docs: https://www.weather.gov/documentation/services-web-api
 */

const NWS_BASE = 'https://api.weather.gov';

const NWS_HEADERS = {
  'User-Agent': '(polymarket-weather-scanner, github.com/polymarket-weather-scanner)',
  'Accept': 'application/geo+json',
};

// Cache grid points — they never change for a given lat/lon
const gridPointCache = new Map();

/**
 * Fetch NWS forecast for a US city
 * Returns null for non-US cities or on error
 */
export async function fetchNWSForecast(city, daysAhead = 7) {
  if (city.country !== 'US') {
    return null;
  }

  console.log(`[NWS] Fetching forecast for ${city.name}...`);

  try {
    // Step 1: Get grid point
    const grid = await getGridPoint(city.lat, city.lon);
    if (!grid) return null;

    // Step 2: Get raw grid data (most precise, in Celsius)
    const gridData = await getGridData(grid.office, grid.gridX, grid.gridY);
    if (!gridData) return null;

    // Step 3: Process into standardized format
    const forecasts = processNWSData(city, gridData, daysAhead);

    if (!forecasts || forecasts.length === 0) {
      console.warn(`[NWS] No usable forecast data for ${city.name}`);
      return null;
    }

    console.log(`[NWS] Got ${forecasts.length} days forecast for ${city.name}`);

    return {
      city: city.name,
      forecasts,
      source: 'nws',
      getDay: (index) => forecasts[Math.min(index, forecasts.length - 1)],
    };
  } catch (error) {
    console.warn(`[NWS] Error for ${city.name}:`, error.message);
    return null;
  }
}

/**
 * Get NWS grid point for a lat/lon (cached)
 */
async function getGridPoint(lat, lon) {
  const cacheKey = `${lat.toFixed(4)},${lon.toFixed(4)}`;

  if (gridPointCache.has(cacheKey)) {
    return gridPointCache.get(cacheKey);
  }

  try {
    const url = `${NWS_BASE}/points/${lat.toFixed(4)},${lon.toFixed(4)}`;
    const res = await fetch(url, { headers: NWS_HEADERS });

    if (!res.ok) {
      console.warn(`[NWS] Grid point failed (${res.status}) for ${cacheKey}`);
      return null;
    }

    const data = await res.json();
    const grid = {
      office: data.properties.gridId,
      gridX: data.properties.gridX,
      gridY: data.properties.gridY,
    };

    gridPointCache.set(cacheKey, grid);
    return grid;
  } catch (e) {
    console.warn(`[NWS] Grid point error:`, e.message);
    return null;
  }
}

/**
 * Get raw grid data (hourly values in Celsius)
 */
async function getGridData(office, gridX, gridY) {
  try {
    const url = `${NWS_BASE}/gridpoints/${office}/${gridX},${gridY}`;
    const res = await fetch(url, { headers: NWS_HEADERS });

    if (!res.ok) {
      console.warn(`[NWS] Grid data failed (${res.status})`);
      return null;
    }

    return await res.json();
  } catch (e) {
    console.warn(`[NWS] Grid data error:`, e.message);
    return null;
  }
}

/**
 * Convert a UTC ISO datetime string to a local date string (YYYY-MM-DD)
 * using a fixed UTC offset derived from the city's timezone.
 */
function utcToLocalDate(isoString, tzOffsetHours) {
  const utcDate = new Date(isoString.split('/')[0]); // Strip ISO duration part
  const localMs = utcDate.getTime() + (tzOffsetHours * 3600000);
  const local = new Date(localMs);
  return local.toISOString().split('T')[0];
}

/**
 * Estimate UTC offset for a US timezone name.
 * Approximation (ignores DST edge cases, but good enough for day grouping).
 */
function estimateUTCOffset(tz) {
  const offsets = {
    'America/New_York': -5, 'America/Chicago': -6,
    'America/Denver': -7, 'America/Los_Angeles': -8,
    'America/Phoenix': -7, 'America/Indiana/Indianapolis': -5,
    'America/Detroit': -5, 'America/Anchorage': -9,
    'Pacific/Honolulu': -10,
  };
  return offsets[tz] || -5; // Default EST
}

/**
 * Process NWS grid data into standardized daily forecast format
 *
 * NWS grid data has temperature values with ISO 8601 duration periods:
 *   { validTime: "2026-02-05T08:00:00+00:00/PT12H", value: -6.11 }
 *
 * IMPORTANT: validTime is UTC. We must convert to city local time before
 * grouping by day, otherwise temperatures get assigned to the wrong day.
 *
 * maxTemperature values are already daily max forecasts — take the first
 * value per local day (not Math.max, which can mix overlapping periods).
 */
function processNWSData(city, gridData, daysAhead) {
  const tempValues = gridData?.properties?.maxTemperature?.values;
  if (!tempValues || tempValues.length === 0) {
    return null;
  }

  const usesF = usesFahrenheit(city.country);
  const forecasts = [];
  const tzOffset = estimateUTCOffset(city.tz);

  // Group max temperature values by LOCAL date
  const dailyMaxTemps = {};

  for (const entry of tempValues) {
    if (entry.value === null || entry.value === undefined) continue;

    const localDate = utcToLocalDate(entry.validTime, tzOffset);
    // Take the first value per day (NWS maxTemperature is already the daily max)
    if (!dailyMaxTemps[localDate]) {
      dailyMaxTemps[localDate] = entry.value; // Celsius
    }
  }

  // Also get min temps if available
  const minTempValues = gridData?.properties?.minTemperature?.values || [];
  const dailyMinTemps = {};

  for (const entry of minTempValues) {
    if (entry.value === null || entry.value === undefined) continue;

    const localDate = utcToLocalDate(entry.validTime, tzOffset);
    if (!dailyMinTemps[localDate]) {
      dailyMinTemps[localDate] = entry.value;
    }
  }

  // Build daily forecasts
  const dates = Object.keys(dailyMaxTemps).sort();
  const maxDays = Math.min(dates.length, daysAhead + 1);

  for (let i = 0; i < maxDays; i++) {
    const date = dates[i];

    const tempMaxC = dailyMaxTemps[date];
    const tempMax = usesF ? celsiusToFahrenheit(tempMaxC) : tempMaxC;

    // Min temp
    const tempMinC = dailyMinTemps[date] !== undefined ? dailyMinTemps[date] : null;
    const tempMin = tempMinC !== null
      ? (usesF ? celsiusToFahrenheit(tempMinC) : tempMinC)
      : null;

    forecasts.push({
      date,
      tempMax: Math.round(tempMax * 10) / 10,
      tempMaxC: Math.round(tempMaxC * 10) / 10,
      tempMin: tempMin !== null ? Math.round(tempMin * 10) / 10 : null,
      unit: usesF ? 'F' : 'C',
      models: [{
        name: 'NWS',
        value: Math.round(tempMax * 10) / 10,
        valueC: Math.round(tempMaxC * 10) / 10,
      }],
      ensemble: null, // Single source, no ensemble stats
    });
  }

  return forecasts;
}
