# Prompt: Debug & Troubleshooting

## Contexte
Tu rencontres un problème avec le scanner. Ce prompt te guide pour identifier et résoudre les bugs courants.

## Problèmes Courants et Solutions

### 1. "0 marchés trouvés"

**Causes possibles :**
- Les slugs Polymarket ont changé
- Le format des questions a changé
- L'API Polymarket est down

**Debug :**
```javascript
// Dans polymarket.js, ajouter des logs
console.log('[Polymarket] Trying slug:', slug);
console.log('[Polymarket] Response:', data);

// Tester manuellement dans le navigateur
// https://gamma-api.polymarket.com/events?slug=highest-temperature-in-nyc-on-february-6-2026
```

**Solutions :**
1. Vérifier le format des slugs dans `buildSlugs()`
2. Ajouter de nouveaux patterns si Polymarket a changé
3. Vérifier que les villes dans `POLYMARKET_CITIES` sont correctes

---

### 2. "No forecast for [City]"

**Causes possibles :**
- La ville n'est pas dans `cities.js`
- Le parsing de la question échoue
- L'API Open-Meteo rate limit

**Debug :**
```javascript
// Dans useMarkets.js
console.log('[useMarkets] Parsed question:', parsed);
console.log('[useMarkets] Found city:', city);

// Dans openmeteo.js
console.log('[Weather] Fetching for:', city.name, city.lat, city.lon);
```

**Solutions :**
1. Ajouter la ville dans `src/constants/cities.js`
2. Vérifier les coordonnées (lat/lon correctes)
3. Ajouter des aliases si le nom varie

---

### 3. Edge = NaN ou undefined

**Causes possibles :**
- `marketPrice` est NaN
- `confidence` est NaN
- Le bracket n'est pas parsé

**Debug :**
```javascript
// Dans analyzer.js
console.log('[Analyzer] Market:', market);
console.log('[Analyzer] Parsed bracket:', parseBracket(outcomes[i]));
console.log('[Analyzer] Market price:', marketPrice);
console.log('[Analyzer] Confidence:', confidence);
```

**Solutions :**
1. Vérifier `parseBracket()` avec le format exact
2. Vérifier que `outcomePrices` est bien un array de strings
3. Ajouter des guards contre NaN :
```javascript
if (isNaN(marketPrice) || marketPrice === 0) return null;
```

---

### 4. Température incorrecte (mauvaise unité)

**Symptôme :** Les prédictions semblent décalées de ~20-30°

**Cause :** Confusion Fahrenheit/Celsius

**Debug :**
```javascript
console.log('[Forecast] Raw temp (C):', tempMaxC);
console.log('[Forecast] City country:', city.country);
console.log('[Forecast] Uses F:', usesFahrenheit(city.country));
console.log('[Forecast] Converted:', tempMax);
```

**Solutions :**
1. Vérifier `usesFahrenheit()` dans `cities.js`
2. Vérifier `detectUnit()` dans `parser.js`
3. S'assurer que Open-Meteo retourne toujours en Celsius

---

### 5. CORS Error

**Symptôme :** `Access-Control-Allow-Origin` error dans la console

**APIs concernées :**
- AviationWeather (bloqué)
- Parfois Polymarket

**Solutions :**

**Option A : Proxy Vite (dev uniquement)**
```javascript
// vite.config.js
export default {
  server: {
    proxy: {
      '/api/aviation': {
        target: 'https://aviationweather.gov/api/data',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/aviation/, '')
      }
    }
  }
}
```

**Option B : Proxy CORS public**
```javascript
const CORS_PROXY = 'https://corsproxy.io/?';
const url = `${CORS_PROXY}${encodeURIComponent(originalUrl)}`;
```

**Option C : Backend (production)**
- Créer un simple backend Node/Cloudflare Worker

---

### 6. L'UI ne se met pas à jour

**Causes possibles :**
- State mutation directe
- useEffect mal configuré
- Référence d'objet identique

**Debug :**
```javascript
// Ajouter dans le composant
useEffect(() => {
  console.log('[Component] markets changed:', markets.length);
}, [markets]);
```

**Solutions :**
```javascript
// ❌ Mauvais - mutation
markets.push(newMarket);
setMarkets(markets);

// ✅ Bon - nouvelle référence
setMarkets([...markets, newMarket]);
```

---

### 7. Performance lente

**Causes possibles :**
- Trop d'appels API en série
- Re-renders excessifs
- Pas de cache

**Solutions :**

**Batch les appels API :**
```javascript
// ❌ Mauvais
for (const city of cities) {
  const forecast = await fetchForecast(city);
}

// ✅ Bon
const forecasts = await Promise.allSettled(
  cities.map(city => fetchForecast(city))
);
```

**Mémoiser les calculs :**
```javascript
const analyzed = useMemo(() => {
  return markets.map(m => analyzeMarket(m));
}, [markets]);
```

**Cache les prévisions :**
```javascript
const forecastCache = {};
if (forecastCache[city.name]) {
  return forecastCache[city.name];
}
```

---

## Outils de Debug

### Console Logs Structurés
```javascript
// Préfixer tous les logs par module
console.log('[Polymarket]', ...);
console.log('[Weather]', ...);
console.log('[Analyzer]', ...);
console.log('[UI]', ...);
```

### React DevTools
- Installer l'extension
- Vérifier les re-renders avec "Highlight updates"
- Inspecter les hooks

### Network Tab
- Vérifier les appels API
- Vérifier les temps de réponse
- Identifier les erreurs 4xx/5xx

---

## Checklist Debug

- [ ] Identifier le module concerné (API, parsing, calcul, UI)
- [ ] Ajouter des console.log ciblés
- [ ] Reproduire le bug avec des données minimales
- [ ] Vérifier les types (string vs number, array vs object)
- [ ] Tester avec différentes villes/dates
- [ ] Nettoyer les logs après résolution
