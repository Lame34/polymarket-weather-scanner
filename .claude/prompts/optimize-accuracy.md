# Prompt: Optimiser la Précision des Prévisions

## Contexte
Tu veux améliorer la précision du scanner pour maximiser les trades gagnants.

## Instructions

1. **Lis d'abord les skills pertinents** :
   ```
   view .claude/skills/weather-apis/SKILL.md
   view .claude/skills/trading-edge/SKILL.md
   ```

2. **Analyse le code actuel** :
   - `src/services/openmeteo.js` - Sources de données
   - `src/services/analyzer.js` - Calcul de confiance
   - `src/constants/thresholds.js` - Seuils de signaux

## Axes d'Optimisation

### 1. Améliorer les Sources de Données

**Priorité HAUTE - Ajouter HRRR pour USA (J+0/J+1)**
```javascript
// Dans openmeteo.js, utiliser l'endpoint GFS+HRRR
const GFS_HRRR_URL = 'https://api.open-meteo.com/v1/gfs';

// HRRR = mise à jour toutes les heures, 3km résolution
// Uniquement pour les marchés à moins de 48h
if (daysAhead <= 2 && isUSA(city)) {
  const hrrrData = await fetchGFSHRRR(city);
  // Pondérer HRRR plus fortement pour court terme
}
```

**Priorité HAUTE - Ajouter NWS comme validation**
```javascript
// Nouveau service: nws.js
// Les prévisions NWS sont la "vérité terrain" pour les USA
// Utile pour valider notre confiance
async function fetchNWSForecast(lat, lon) {
  const gridPoint = await getGridPoint(lat, lon);
  const forecast = await getForecast(gridPoint);
  return parseForecast(forecast);
}
```

**Priorité MOYENNE - Ensemble API**
```javascript
// Utiliser l'ensemble API pour les probabilités exactes
const ENSEMBLE_URL = 'https://api.open-meteo.com/v1/ensemble';
// Donne les 51 membres ECMWF + 31 GFS
// Permet un calcul de confiance plus précis
```

### 2. Améliorer le Calcul de Confiance

**Actuel (simplifié)**
```javascript
confidence = BASE_CONFIDENCE[daysAhead] * (1 - edgePenalty);
```

**Amélioré (multi-facteur)**
```javascript
function calculateAdvancedConfidence(forecast, market, city) {
  // 1. Base temporelle
  let conf = BASE_CONFIDENCE[forecast.daysAhead];
  
  // 2. Accord inter-modèles (le plus important)
  const { agreement, stdDev } = forecast.ensemble;
  conf *= (0.7 + agreement * 0.3);
  
  // 3. Probabilité exacte dans le bracket (CDF)
  const probInBracket = calculateBracketProbability(
    forecast.ensemble.mean,
    forecast.ensemble.stdDev,
    market.bracket
  );
  conf = Math.min(conf, probInBracket + 0.05);
  
  // 4. Historique de précision du modèle pour cette ville
  const historicalAccuracy = getHistoricalAccuracy(city.name);
  conf *= historicalAccuracy;
  
  // 5. Distance au bord du bracket
  const edgePenalty = calculateEdgePenalty(
    forecast.tempMax,
    market.bracket
  );
  conf *= (1 - edgePenalty);
  
  // 6. Météo stable vs instable
  const stabilityFactor = getWeatherStability(city, forecast.date);
  conf *= stabilityFactor;
  
  return Math.max(0.10, Math.min(0.95, conf));
}
```

### 3. Tracking de Précision Historique

**Implémenter un système de backtest**
```javascript
// Nouveau: src/services/accuracy.js

// Stocker les prédictions passées
const predictionLog = {
  timestamp: Date.now(),
  marketId: market.id,
  prediction: forecast.tempMax,
  bracket: analysis.bracket,
  confidence: analysis.confidence,
  edge: analysis.edge,
  // À remplir après résolution
  actualTemp: null,
  wasCorrect: null
};

// Calculer la précision par modèle/ville
function getModelAccuracy(modelName, cityName, days = 30) {
  const predictions = getPredictions({ modelName, cityName, days });
  const correct = predictions.filter(p => p.wasCorrect);
  return {
    accuracy: correct.length / predictions.length,
    count: predictions.length,
    byDaysAhead: groupByDaysAhead(predictions)
  };
}
```

### 4. Calibration des Seuils

**Ajuster dynamiquement les seuils**
```javascript
// Si notre accuracy historique est < 60%, être plus conservateur
function getCalibratedThresholds(historicalAccuracy) {
  const calibration = historicalAccuracy / 0.70; // Baseline 70%
  
  return {
    STRONG_BUY: 0.20 / calibration,  // Plus strict si moins précis
    BUY: 0.10 / calibration,
    WATCH: 0.05 / calibration,
    PASS: 0
  };
}
```

## Métriques à Suivre

| Métrique | Cible | Comment |
|----------|-------|---------|
| Win Rate | > 65% | Track résolutions |
| Brier Score | < 0.20 | Calibration proba |
| Edge moyen trades gagnants | > 15% | Filter STRONG_BUY |
| Faux positifs | < 20% | Signaux sans edge réel |

## Plan d'Action

1. **Semaine 1** : Ajouter HRRR pour marchés USA J+0/J+1
2. **Semaine 2** : Implémenter tracking de précision
3. **Semaine 3** : Calibrer les seuils basé sur historique
4. **Semaine 4** : Ajouter NWS comme validation

## Checklist Optimisation

- [ ] Sources de données diversifiées
- [ ] Calcul de confiance multi-facteur
- [ ] Tracking historique implémenté
- [ ] Seuils calibrés sur données réelles
- [ ] Backtest positif sur 30 jours
