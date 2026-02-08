export const CITIES = {
  // ===== USA (Fahrenheit) - Coordonnées EXACTES des stations Polymarket =====
  // NYC utilise LaGuardia (KLGA), pas JFK
  "NYC": { lat: 40.7794, lon: -73.8803, tz: "America/New_York", country: "US", icao: "KLGA", aliases: ["New York", "New York City", "Manhattan"] },
  "Los Angeles": { lat: 34.0522, lon: -118.2437, tz: "America/Los_Angeles", country: "US", icao: "KLAX", aliases: ["LA", "L.A."] },
  // Chicago utilise O'Hare (KORD)
  "Chicago": { lat: 41.9602, lon: -87.9316, tz: "America/Chicago", country: "US", icao: "KORD" },
  "Houston": { lat: 29.7604, lon: -95.3698, tz: "America/Chicago", country: "US", icao: "KIAH" },
  "Phoenix": { lat: 33.4484, lon: -112.0740, tz: "America/Phoenix", country: "US", icao: "KPHX" },
  "Philadelphia": { lat: 39.9526, lon: -75.1652, tz: "America/New_York", country: "US", icao: "KPHL", aliases: ["Philly"] },
  "San Antonio": { lat: 29.4241, lon: -98.4936, tz: "America/Chicago", country: "US", icao: "KSAT" },
  "San Diego": { lat: 32.7157, lon: -117.1611, tz: "America/Los_Angeles", country: "US", icao: "KSAN" },
  // Dallas utilise DFW
  "Dallas": { lat: 32.8974, lon: -97.022, tz: "America/Chicago", country: "US", icao: "KDFW" },
  "San Jose": { lat: 37.3382, lon: -121.8863, tz: "America/Los_Angeles", country: "US", icao: "KSJC" },
  "Austin": { lat: 30.2672, lon: -97.7431, tz: "America/Chicago", country: "US", icao: "KAUS" },
  "Jacksonville": { lat: 30.3322, lon: -81.6557, tz: "America/New_York", country: "US", icao: "KJAX" },
  "Fort Worth": { lat: 32.7555, lon: -97.3308, tz: "America/Chicago", country: "US", icao: "KFTW" },
  "Columbus": { lat: 39.9612, lon: -82.9988, tz: "America/New_York", country: "US", icao: "KCMH" },
  "Charlotte": { lat: 35.2271, lon: -80.8431, tz: "America/New_York", country: "US", icao: "KCLT" },
  "San Francisco": { lat: 37.7749, lon: -122.4194, tz: "America/Los_Angeles", country: "US", icao: "KSFO", aliases: ["SF", "San Fran"] },
  "Indianapolis": { lat: 39.7684, lon: -86.1581, tz: "America/Indiana/Indianapolis", country: "US", icao: "KIND", aliases: ["Indy"] },
  // Seattle utilise Sea-Tac
  "Seattle": { lat: 47.4447, lon: -122.3144, tz: "America/Los_Angeles", country: "US", icao: "KSEA" },
  "Denver": { lat: 39.7392, lon: -104.9903, tz: "America/Denver", country: "US", icao: "KDEN" },
  "Washington": { lat: 38.9072, lon: -77.0369, tz: "America/New_York", country: "US", icao: "KIAD", aliases: ["Washington DC", "DC", "D.C."] },
  "Boston": { lat: 42.3601, lon: -71.0589, tz: "America/New_York", country: "US", icao: "KBOS" },
  "Nashville": { lat: 36.1627, lon: -86.7816, tz: "America/Chicago", country: "US", icao: "KBNA" },
  "Detroit": { lat: 42.3314, lon: -83.0458, tz: "America/Detroit", country: "US", icao: "KDTW" },
  "Portland": { lat: 45.5051, lon: -122.6750, tz: "America/Los_Angeles", country: "US", icao: "KPDX" },
  "Las Vegas": { lat: 36.1699, lon: -115.1398, tz: "America/Los_Angeles", country: "US", icao: "KLAS", aliases: ["Vegas"] },
  // Miami utilise MIA
  "Miami": { lat: 25.7881, lon: -80.3169, tz: "America/New_York", country: "US", icao: "KMIA" },
  // Atlanta utilise Hartsfield-Jackson
  "Atlanta": { lat: 33.6297, lon: -84.4422, tz: "America/New_York", country: "US", icao: "KATL" },
  "Minneapolis": { lat: 44.9778, lon: -93.2650, tz: "America/Chicago", country: "US", icao: "KMSP" },
  "New Orleans": { lat: 29.9511, lon: -90.0715, tz: "America/Chicago", country: "US", icao: "KMSY", aliases: ["NOLA"] },

  // ===== EUROPE (Celsius) - Coordonnées EXACTES des stations Polymarket =====
  // London utilise London City Airport (EGLC), pas Heathrow
  "London": { lat: 51.505, lon: 0.055, tz: "Europe/London", country: "UK", icao: "EGLC" },
  "Paris": { lat: 48.8566, lon: 2.3522, tz: "Europe/Paris", country: "FR", icao: "LFPG" },
  "Berlin": { lat: 52.5200, lon: 13.4050, tz: "Europe/Berlin", country: "DE", icao: "EDDB" },
  "Madrid": { lat: 40.4168, lon: -3.7038, tz: "Europe/Madrid", country: "ES", icao: "LEMD" },
  "Rome": { lat: 41.9028, lon: 12.4964, tz: "Europe/Rome", country: "IT", icao: "LIRF" },
  "Amsterdam": { lat: 52.3676, lon: 4.9041, tz: "Europe/Amsterdam", country: "NL", icao: "EHAM" },
  "Vienna": { lat: 48.2082, lon: 16.3738, tz: "Europe/Vienna", country: "AT" },
  "Barcelona": { lat: 41.3851, lon: 2.1734, tz: "Europe/Madrid", country: "ES" },
  "Munich": { lat: 48.1351, lon: 11.5820, tz: "Europe/Berlin", country: "DE" },
  "Milan": { lat: 45.4642, lon: 9.1900, tz: "Europe/Rome", country: "IT" },
  "Dublin": { lat: 53.3498, lon: -6.2603, tz: "Europe/Dublin", country: "IE" },
  "Brussels": { lat: 50.8503, lon: 4.3517, tz: "Europe/Brussels", country: "BE" },
  "Lisbon": { lat: 38.7223, lon: -9.1393, tz: "Europe/Lisbon", country: "PT" },
  "Stockholm": { lat: 59.3293, lon: 18.0686, tz: "Europe/Stockholm", country: "SE" },
  "Oslo": { lat: 59.9139, lon: 10.7522, tz: "Europe/Oslo", country: "NO" },
  "Copenhagen": { lat: 55.6761, lon: 12.5683, tz: "Europe/Copenhagen", country: "DK" },
  "Helsinki": { lat: 60.1699, lon: 24.9384, tz: "Europe/Helsinki", country: "FI" },
  "Warsaw": { lat: 52.2297, lon: 21.0122, tz: "Europe/Warsaw", country: "PL" },
  "Prague": { lat: 50.0755, lon: 14.4378, tz: "Europe/Prague", country: "CZ" },
  "Athens": { lat: 37.9838, lon: 23.7275, tz: "Europe/Athens", country: "GR" },
  "Zurich": { lat: 47.3769, lon: 8.5417, tz: "Europe/Zurich", country: "CH" },
  "Geneva": { lat: 46.2044, lon: 6.1432, tz: "Europe/Zurich", country: "CH" },

  // ===== ASIE / MOYEN-ORIENT (Celsius) - Coordonnées EXACTES des stations Polymarket =====
  "Tokyo": { lat: 35.6762, lon: 139.6503, tz: "Asia/Tokyo", country: "JP", icao: "RJTT" },
  // Seoul utilise Incheon (RKSI)
  "Seoul": { lat: 37.469, lon: 126.451, tz: "Asia/Seoul", country: "KR", icao: "RKSI" },
  // Ankara utilise Esenboğa (LTAC)
  "Ankara": { lat: 40.128, lon: 32.995, tz: "Europe/Istanbul", country: "TR", icao: "LTAC" },
  "Beijing": { lat: 39.9042, lon: 116.4074, tz: "Asia/Shanghai", country: "CN" },
  "Shanghai": { lat: 31.2304, lon: 121.4737, tz: "Asia/Shanghai", country: "CN" },
  "Hong Kong": { lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong", country: "HK", icao: "VHHH" },
  "Singapore": { lat: 1.3521, lon: 103.8198, tz: "Asia/Singapore", country: "SG", icao: "WSSS" },
  "Bangkok": { lat: 13.7563, lon: 100.5018, tz: "Asia/Bangkok", country: "TH" },
  "Mumbai": { lat: 19.0760, lon: 72.8777, tz: "Asia/Kolkata", country: "IN" },
  "Delhi": { lat: 28.7041, lon: 77.1025, tz: "Asia/Kolkata", country: "IN", aliases: ["New Delhi"] },
  "Dubai": { lat: 25.2048, lon: 55.2708, tz: "Asia/Dubai", country: "AE", icao: "OMDB" },
  "Taipei": { lat: 25.0330, lon: 121.5654, tz: "Asia/Taipei", country: "TW" },
  "Osaka": { lat: 34.6937, lon: 135.5023, tz: "Asia/Tokyo", country: "JP" },
  "Kuala Lumpur": { lat: 3.1390, lon: 101.6869, tz: "Asia/Kuala_Lumpur", country: "MY", aliases: ["KL"] },

  // ===== OCÉANIE (Celsius) =====
  "Sydney": { lat: -33.8688, lon: 151.2093, tz: "Australia/Sydney", country: "AU", icao: "YSSY" },
  "Melbourne": { lat: -37.8136, lon: 144.9631, tz: "Australia/Melbourne", country: "AU", icao: "YMML" },
  "Brisbane": { lat: -27.4698, lon: 153.0251, tz: "Australia/Brisbane", country: "AU" },
  "Perth": { lat: -31.9505, lon: 115.8605, tz: "Australia/Perth", country: "AU" },
  "Auckland": { lat: -36.8509, lon: 174.7645, tz: "Pacific/Auckland", country: "NZ" },
  // Wellington utilise Wellington Intl (NZWN) - coordonnées exactes Polymarket
  "Wellington": { lat: -41.331, lon: 174.806, tz: "Pacific/Auckland", country: "NZ", icao: "NZWN" },

  // ===== AMÉRIQUE DU SUD (Celsius) - Coordonnées EXACTES des stations Polymarket =====
  "São Paulo": { lat: -23.5505, lon: -46.6333, tz: "America/Sao_Paulo", country: "BR", aliases: ["Sao Paulo"] },
  // Buenos Aires utilise Ezeiza/Pistarini (SAEZ)
  "Buenos Aires": { lat: -34.822, lon: -58.536, tz: "America/Argentina/Buenos_Aires", country: "AR", icao: "SAEZ" },
  "Rio de Janeiro": { lat: -22.9068, lon: -43.1729, tz: "America/Sao_Paulo", country: "BR", aliases: ["Rio"] },
  "Lima": { lat: -12.0464, lon: -77.0428, tz: "America/Lima", country: "PE" },
  "Bogotá": { lat: 4.7110, lon: -74.0721, tz: "America/Bogota", country: "CO", aliases: ["Bogota"] },
  "Santiago": { lat: -33.4489, lon: -70.6693, tz: "America/Santiago", country: "CL" },

  // ===== CANADA (Celsius) - Coordonnées EXACTES des stations Polymarket =====
  // Toronto utilise Pearson Intl (CYYZ)
  "Toronto": { lat: 43.679, lon: -79.629, tz: "America/Toronto", country: "CA", icao: "CYYZ" },
  "Vancouver": { lat: 49.2827, lon: -123.1207, tz: "America/Vancouver", country: "CA" },
  "Montreal": { lat: 45.5017, lon: -73.5673, tz: "America/Montreal", country: "CA", aliases: ["Montréal"] },
  "Calgary": { lat: 51.0447, lon: -114.0719, tz: "America/Edmonton", country: "CA" },
  "Ottawa": { lat: 45.4215, lon: -75.6972, tz: "America/Toronto", country: "CA" },

  // ===== MEXIQUE (Celsius) =====
  "Mexico City": { lat: 19.4326, lon: -99.1332, tz: "America/Mexico_City", country: "MX", aliases: ["CDMX", "Ciudad de México"] },
  "Cancun": { lat: 21.1619, lon: -86.8515, tz: "America/Cancun", country: "MX", aliases: ["Cancún"] },
};

/**
 * Trouve une ville par son nom ou alias
 */
export function findCity(name) {
  if (!name) return null;

  const normalized = name.trim();

  // 1. Recherche exacte
  if (CITIES[normalized]) {
    return { name: normalized, ...CITIES[normalized] };
  }

  // 2. Recherche par alias (exact)
  for (const [cityName, data] of Object.entries(CITIES)) {
    if (data.aliases?.some(alias => alias.toLowerCase() === normalized.toLowerCase())) {
      return { name: cityName, ...data };
    }
  }

  // 3. Recherche case-insensitive
  for (const [cityName, data] of Object.entries(CITIES)) {
    if (cityName.toLowerCase() === normalized.toLowerCase()) {
      return { name: cityName, ...data };
    }
  }

  // 4. Recherche partielle
  for (const [cityName, data] of Object.entries(CITIES)) {
    if (cityName.toLowerCase().includes(normalized.toLowerCase()) ||
        normalized.toLowerCase().includes(cityName.toLowerCase())) {
      return { name: cityName, ...data };
    }
  }

  // 5. Recherche dans les aliases (partielle)
  for (const [cityName, data] of Object.entries(CITIES)) {
    if (data.aliases?.some(alias =>
      alias.toLowerCase().includes(normalized.toLowerCase()) ||
      normalized.toLowerCase().includes(alias.toLowerCase())
    )) {
      return { name: cityName, ...data };
    }
  }

  return null;
}

/**
 * Vérifie si une ville utilise Fahrenheit
 */
export function usesFahrenheit(country) {
  return country === "US";
}

/**
 * Retourne toutes les villes d'un pays
 */
export function getCitiesByCountry(country) {
  return Object.entries(CITIES)
    .filter(([_, data]) => data.country === country)
    .map(([name, data]) => ({ name, ...data }));
}
