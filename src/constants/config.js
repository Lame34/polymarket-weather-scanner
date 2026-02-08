export const CONFIG = {
  // Refresh
  AUTO_REFRESH_INTERVAL: 60000, // 60 secondes

  // APIs - En dev, on passe par le proxy Vite
  // En prod, on utilise directement les URLs (ou un backend)
  POLYMARKET_API: import.meta.env.DEV ? '/api/polymarket' : 'https://gamma-api.polymarket.com',
  POLYMARKET_CLOB: import.meta.env.DEV ? '/api/clob' : 'https://clob.polymarket.com',
  OPENMETEO_API: 'https://api.open-meteo.com/v1/forecast', // Pas de CORS sur Open-Meteo
  NWS_API: 'https://api.weather.gov',                   // Gratuit, USA only
  AVIATION_API: 'https://aviationweather.gov/api/data',

  // CORS Proxy settings (pour Aviation API qui peut bloquer CORS)
  USE_PROXY: false, // Mettre à true si CORS bloque
  CORS_PROXY: 'https://corsproxy.io/?', // Proxy CORS gratuit

  // Filtres
  MIN_VOLUME_USD: 100,
  MAX_MARKETS: 50,

  // Mots-clés pour détecter les marchés météo
  WEATHER_KEYWORDS: ['temperature', 'weather', 'high in', 'low in', 'degrees', 'highest', 'lowest', '°f', '°c', 'fahrenheit', 'celsius', 'temp'],
};
