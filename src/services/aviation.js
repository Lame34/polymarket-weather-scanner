import { CONFIG } from '../constants/config';

/**
 * Fetch METAR (current weather observation) from AviationWeather API
 */
export async function fetchMETAR(icaoCode) {
  if (!icaoCode) return null;

  try {
    const url = `${CONFIG.AVIATION_API}/metar?ids=${icaoCode}&format=json`;
    const response = await fetchWithCors(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (Array.isArray(data) && data.length > 0) {
      return parseMetarData(data[0]);
    }

    return null;
  } catch (error) {
    console.error('Error fetching METAR:', error);
    return null;
  }
}

/**
 * Fetch TAF (Terminal Aerodrome Forecast) from AviationWeather API
 */
export async function fetchTAF(icaoCode) {
  if (!icaoCode) return null;

  try {
    const url = `${CONFIG.AVIATION_API}/taf?ids=${icaoCode}&format=json`;
    const response = await fetchWithCors(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (Array.isArray(data) && data.length > 0) {
      return parseTafData(data[0]);
    }

    return null;
  } catch (error) {
    console.error('Error fetching TAF:', error);
    return null;
  }
}

/**
 * Fetch with CORS proxy
 */
async function fetchWithCors(url) {
  // AviationWeather usually blocks CORS, so use proxy directly
  if (CONFIG.USE_PROXY) {
    const proxyUrl = `${CONFIG.CORS_PROXY}${encodeURIComponent(url)}`;
    return fetch(proxyUrl);
  }

  return fetch(url);
}

/**
 * Parse METAR response
 */
function parseMetarData(metar) {
  return {
    icaoId: metar.icaoId,
    temperature: metar.temp,        // In Celsius
    dewpoint: metar.dewp,           // In Celsius
    windDirection: metar.wdir,      // In degrees
    windSpeed: metar.wspd,          // In knots
    visibility: metar.visib,        // In statute miles
    altimeter: metar.altim,         // In inches of mercury
    clouds: metar.clouds || [],
    rawOb: metar.rawOb,
    observationTime: metar.obsTime,
  };
}

/**
 * Parse TAF response
 */
function parseTafData(taf) {
  return {
    icaoId: taf.icaoId,
    issueTime: taf.issueTime,
    validTimeFrom: taf.validTimeFrom,
    validTimeTo: taf.validTimeTo,
    rawTAF: taf.rawTAF,
    forecasts: taf.forecast || [],
  };
}

/**
 * Get current temperature from METAR
 */
export async function getCurrentTemperature(icaoCode) {
  const metar = await fetchMETAR(icaoCode);
  if (metar && metar.temperature !== undefined) {
    return {
      tempCelsius: metar.temperature,
      observationTime: metar.observationTime,
      source: 'METAR',
    };
  }
  return null;
}
