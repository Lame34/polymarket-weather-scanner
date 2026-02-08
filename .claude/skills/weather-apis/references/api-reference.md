# Weather APIs - Référence Technique

## Open-Meteo - Configuration Complète

### Endpoint Forecast Multi-Modèle

```javascript
// Configuration optimale pour le scanner
const MULTI_MODEL_REQUEST = {
  baseUrl: 'https://api.open-meteo.com/v1/forecast',
  
  buildUrl(lat, lon, options = {}) {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      daily: 'temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode',
      hourly: 'temperature_2m,precipitation_probability',
      models: [
        'ecmwf_ifs04',
        'gfs_seamless', 
        'icon_seamless',
        'gem_seamless',
        'jma_seamless',
        'meteofrance_seamless'
      ].join(','),
      timezone: options.timezone || 'auto',
      forecast_days: options.days || 10,
      past_days: 0
    });
    
    return `${this.baseUrl}?${params}`;
  },
  
  // Réponse type
  responseStructure: {
    daily: {
      time: ['2026-02-05', '2026-02-06', ...],
      // Chaque modèle a son propre array
      temperature_2m_max_ecmwf_ifs04: [12.3, 14.1, ...],
      temperature_2m_max_gfs_seamless: [12.1, 13.9, ...],
      temperature_2m_max_icon_seamless: [12.5, 14.2, ...],
      // etc.
    }
  }
};
```

### Endpoint ECMWF Dédié

```javascript
const ECMWF_REQUEST = {
  baseUrl: 'https://api.open-meteo.com/v1/ecmwf',
  
  buildUrl(lat, lon, options = {}) {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      timezone: options.timezone || 'auto',
      forecast_days: Math.min(options.days || 10, 15)
    });
    
    return `${this.baseUrl}?${params}`;
  }
};
```

### Endpoint GFS + HRRR (USA)

```javascript
const GFS_HRRR_REQUEST = {
  baseUrl: 'https://api.open-meteo.com/v1/gfs',
  
  buildUrl(lat, lon, options = {}) {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      // HRRR données 15-min (USA uniquement)
      minutely_15: 'temperature_2m',
      timezone: options.timezone || 'auto',
      forecast_days: Math.min(options.days || 7, 16)
    });
    
    return `${this.baseUrl}?${params}`;
  },
  
  // HRRR disponible uniquement pour ces régions
  hrrrCoverage: {
    north: 52.8,
    south: 21.1,
    west: -134.1,
    east: -60.9
  }
};
```

### Endpoint Ensemble (Calcul de Confiance)

```javascript
const ENSEMBLE_REQUEST = {
  baseUrl: 'https://api.open-meteo.com/v1/ensemble',
  
  models: {
    'ecmwf_ifs025': { members: 51, resolution: '25km' },
    'gfs025': { members: 31, resolution: '25km' },
    'icon_seamless': { members: 40, resolution: '13km' },
    'gem_global': { members: 21, resolution: '25km' }
  },
  
  buildUrl(lat, lon, options = {}) {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      daily: 'temperature_2m_max,temperature_2m_min',
      models: Object.keys(this.models).join(','),
      timezone: options.timezone || 'auto'
    });
    
    return `${this.baseUrl}?${params}`;
  },
  
  // Réponse inclut tous les membres de l'ensemble
  processEnsemble(data, modelName) {
    // data.daily contient temperature_2m_max_member01, member02, etc.
    const members = [];
    for (let i = 1; i <= this.models[modelName].members; i++) {
      const key = `temperature_2m_max_${modelName}_member${String(i).padStart(2, '0')}`;
      if (data.daily[key]) {
        members.push(data.daily[key]);
      }
    }
    return members;
  }
};
```

---

## National Weather Service API (Gratuit, Illimité) ✅ IMPLÉMENTÉ

> **Fichier** : `src/services/nws.js`
> **Intégration** : Mergé automatiquement avec Open-Meteo dans `useMarkets.js` pour les villes US
> **Données utilisées** : `gridpoints/{office}/{x},{y}` → `maxTemperature` / `minTemperature`

### Configuration

```javascript
const NWS_API = {
  baseUrl: 'https://api.weather.gov',
  
  headers: {
    'User-Agent': '(polymarket-weather-scanner, contact@email.com)',
    'Accept': 'application/geo+json'
  },
  
  // Étape 1: Obtenir le point de grille
  async getGridPoint(lat, lon) {
    const url = `${this.baseUrl}/points/${lat},${lon}`;
    const res = await fetch(url, { headers: this.headers });
    const data = await res.json();
    
    return {
      office: data.properties.gridId,      // ex: "OKX"
      gridX: data.properties.gridX,        // ex: 33
      gridY: data.properties.gridY,        // ex: 37
      forecastUrl: data.properties.forecast,
      forecastHourlyUrl: data.properties.forecastHourly,
      forecastGridDataUrl: data.properties.forecastGridData
    };
  },
  
  // Étape 2: Obtenir les prévisions
  async getForecast(office, gridX, gridY) {
    const url = `${this.baseUrl}/gridpoints/${office}/${gridX},${gridY}/forecast`;
    const res = await fetch(url, { headers: this.headers });
    return res.json();
  },
  
  // Étape 2b: Prévisions horaires détaillées
  async getHourlyForecast(office, gridX, gridY) {
    const url = `${this.baseUrl}/gridpoints/${office}/${gridX},${gridY}/forecast/hourly`;
    const res = await fetch(url, { headers: this.headers });
    return res.json();
  },
  
  // Données brutes de la grille (le plus précis)
  async getGridData(office, gridX, gridY) {
    const url = `${this.baseUrl}/gridpoints/${office}/${gridX},${gridY}`;
    const res = await fetch(url, { headers: this.headers });
    return res.json();
  }
};
```

### Extraction de Température

```javascript
function extractNWSTemperature(gridData, targetDate) {
  const temps = gridData.properties.temperature.values;
  
  // Format: { validTime: "2026-02-05T08:00:00+00:00/PT2H", value: -6.11 }
  // PT2H = cette valeur est valide pour 2 heures
  
  const targetDay = targetDate.toISOString().split('T')[0];
  const dayTemps = temps.filter(t => t.validTime.startsWith(targetDay));
  
  // Convertir Celsius -> Fahrenheit si nécessaire
  const fahrenheit = dayTemps.map(t => (t.value * 9/5) + 32);
  
  return {
    max: Math.max(...fahrenheit),
    min: Math.min(...fahrenheit),
    source: 'NWS'
  };
}
```

---

## AviationWeather API

### METAR (Observations)

```javascript
const AVIATION_API = {
  baseUrl: 'https://aviationweather.gov/api/data',
  
  async getMETAR(icaoCode) {
    const url = `${this.baseUrl}/metar?ids=${icaoCode}&format=json`;
    
    // ⚠️ CORS bloqué - nécessite proxy
    const res = await fetch(url);
    const data = await res.json();
    
    if (data.length === 0) return null;
    
    const obs = data[0];
    return {
      icao: obs.icaoId,
      temperature: obs.temp,        // Celsius
      dewpoint: obs.dewp,
      windDirection: obs.wdir,      // Degrés
      windSpeed: obs.wspd,          // Knots
      visibility: obs.visib,        // Miles
      clouds: obs.clouds,
      rawMETAR: obs.rawOb,
      observationTime: new Date(obs.obsTime)
    };
  },
  
  async getTAF(icaoCode) {
    const url = `${this.baseUrl}/taf?ids=${icaoCode}&format=json`;
    const res = await fetch(url);
    const data = await res.json();
    
    if (data.length === 0) return null;
    
    const taf = data[0];
    return {
      icao: taf.icaoId,
      issueTime: new Date(taf.issueTime),
      validFrom: new Date(taf.validTimeFrom),
      validTo: new Date(taf.validTimeTo),
      forecasts: taf.forecast,
      rawTAF: taf.rawTAF
    };
  }
};
```

### Codes ICAO Importants

```javascript
const ICAO_CODES = {
  // USA - Aéroports principaux
  'NYC': 'KLGA',        // LaGuardia (référence Polymarket)
  'NYC_JFK': 'KJFK',
  'Los Angeles': 'KLAX',
  'Chicago': 'KORD',    // O'Hare
  'Miami': 'KMIA',
  'Atlanta': 'KATL',
  'Dallas': 'KDFW',
  'Denver': 'KDEN',
  'Seattle': 'KSEA',
  'Boston': 'KBOS',
  'San Francisco': 'KSFO',
  'Phoenix': 'KPHX',
  'Houston': 'KIAH',
  'Las Vegas': 'KLAS',
  
  // Europe
  'London': 'EGLC',     // London City (référence Polymarket)
  'London_Heathrow': 'EGLL',
  'Paris': 'LFPG',      // CDG
  'Berlin': 'EDDB',
  'Amsterdam': 'EHAM',
  'Madrid': 'LEMD',
  'Rome': 'LIRF',
  
  // Asie
  'Tokyo': 'RJTT',      // Haneda
  'Seoul': 'RKSI',      // Incheon
  'Singapore': 'WSSS',
  'Hong Kong': 'VHHH',
  'Dubai': 'OMDB',
  
  // Oceanie
  'Sydney': 'YSSY',
  'Melbourne': 'YMML',
  'Auckland': 'NZAA',
  'Wellington': 'NZWN',
  
  // Amérique du Sud
  'Buenos Aires': 'SAEZ',
  'São Paulo': 'SBGR',
  
  // Canada
  'Toronto': 'CYYZ',
  'Vancouver': 'CYVR',
  
  // Turquie
  'Ankara': 'LTAC'
};
```

---

## Tomorrow.io (Backup, 500 req/jour gratuit)

```javascript
const TOMORROW_API = {
  baseUrl: 'https://api.tomorrow.io/v4',
  
  async getForecast(lat, lon, apiKey) {
    const url = new URL(`${this.baseUrl}/weather/forecast`);
    url.searchParams.set('location', `${lat},${lon}`);
    url.searchParams.set('timesteps', '1d');
    url.searchParams.set('units', 'imperial');
    url.searchParams.set('apikey', apiKey);
    
    const res = await fetch(url);
    const data = await res.json();
    
    return data.timelines.daily.map(day => ({
      date: day.time,
      tempMax: day.values.temperatureMax,
      tempMin: day.values.temperatureMin,
      precipProb: day.values.precipitationProbabilityAvg
    }));
  },
  
  // Rate limits
  limits: {
    free: {
      daily: 500,
      hourly: 25,
      perSecond: 3
    }
  }
};
```

---

## Gestion des Erreurs et Retry

```javascript
async function fetchWithRetry(url, options = {}, maxRetries = 3) {
  let lastError;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      const res = await fetch(url, options);
      
      if (res.status === 429) {
        // Rate limited - attendre et retry
        const retryAfter = res.headers.get('Retry-After') || 5;
        await sleep(retryAfter * 1000);
        continue;
      }
      
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      
      return await res.json();
    } catch (e) {
      lastError = e;
      // Backoff exponentiel
      await sleep(Math.pow(2, i) * 1000);
    }
  }
  
  throw lastError;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
```
