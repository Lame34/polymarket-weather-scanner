# CLAUDE.md - Polymarket Weather Scanner

## 🎯 MISSION

Scanner d'opportunités de trading sur les marchés météo Polymarket. Détecte les **edges** (avantages statistiques) entre les prix de marché et les prévisions météo multi-modèles.

**Principe** : Si les meilleurs modèles météo s'accordent sur 35.2°F mais que le marché price "34-35°F" à seulement 41%, il y a un edge de +48%.

---

## 🛠️ STACK

```
React 18 + Vite + TailwindCSS + Lucide React
Frontend only - APIs publiques sans backend
```

---

## 📁 STRUCTURE

```
polymarket-weather-scanner/
├── CLAUDE.md                    # Ce fichier
├── .claude/
│   ├── skills/
│   │   ├── weather-apis/        # 🌤️ APIs météo & précision
│   │   ├── trading-edge/        # 📊 Logique de calcul d'edge
│   │   ├── brainstorm/          # 💡 Génération de features
│   │   └── interface-design/    # 🎨 Design UI
│   └── commands/
├── src/
│   ├── services/
│   │   ├── polymarket.js        # Fetch marchés Polymarket
│   │   ├── openmeteo.js         # Multi-modèle météo
│   │   ├── aviation.js          # METAR/TAF (optionnel)
│   │   └── analyzer.js          # Calcul d'edge
│   ├── hooks/
│   │   ├── useMarkets.js        # Orchestration fetch + analyse
│   │   └── useAutoRefresh.js    # Auto-refresh
│   ├── components/              # UI React
│   ├── constants/
│   │   ├── cities.js            # Mapping villes → coords
│   │   ├── config.js            # Configuration
│   │   └── thresholds.js        # Seuils de signaux
│   └── utils/
│       ├── parser.js            # Parse questions Polymarket
│       ├── temperature.js       # Conversions °F/°C
│       └── formatting.js        # Formatage dates/nombres
└── dist/                        # Build production
```

---

## 🔌 APIs UTILISÉES

### Polymarket (Gamma API)
- **URL** : `https://gamma-api.polymarket.com`
- **Endpoints** : `/events?slug=...`
- **Rate** : Pas de limite connue, batch de 25

### Open-Meteo (Multi-Modèle)
- **URL** : `https://api.open-meteo.com/v1/forecast`
- **Modèles** : ECMWF, GFS, ICON, GEM, JMA, Météo-France
- **Rate** : Gratuit, illimité (usage non-commercial)

### NWS (optionnel, USA)
- **URL** : `https://api.weather.gov`
- **Usage** : Prévisions officielles US
- **Rate** : Gratuit, raisonnable

### AviationWeather (optionnel)
- **URL** : `https://aviationweather.gov/api/data`
- **Usage** : METAR/TAF pour J+0/J+1
- **Rate** : 100 req/min, CORS bloqué

---

## 📐 FORMULES CLÉS

### Edge
```javascript
edge = confidence - marketPrice
```

### Confiance Multi-Modèle
```javascript
// Basée sur la CDF normale de l'ensemble
probability = normalCDF(zMax) - normalCDF(zMin)
confidence = probability × agreementFactor × (1 - daysPenalty)
```

### Signaux
| Signal | Edge | Action |
|--------|------|--------|
| 🔥 ACHAT FORT | > 20% | Entrée agressive |
| ✅ ACHAT | > 10% | Entrée standard |
| ⚠️ SURVEILLER | > 5% | Attendre |
| ➖ PASSER | < 5% | Pas d'action |

---

## ⚙️ CONFIGURATION

```javascript
// src/constants/config.js
{
  AUTO_REFRESH_INTERVAL: 60000,    // 60s
  MIN_VOLUME_USD: 100,             // Filtre volume
  MAX_MARKETS: 50,                 // Limite affichage
  POLYMARKET_FEE: 0.02,            // 2% frais
}

// src/constants/thresholds.js
{
  STRONG_BUY: 0.20,
  BUY: 0.10,
  WATCH: 0.05,
  PASS: 0
}
```

---

## 🚀 COMMANDES

```bash
npm install    # Installation
npm run dev    # Dev server (port 5173)
npm run build  # Build production
```

---

## 📖 SKILLS DISPONIBLES

| Skill | Usage | Lire quand... |
|-------|-------|---------------|
| `weather-apis` | APIs météo, précision, configuration | Ajout/modif d'API météo |
| `trading-edge` | Calculs d'edge, signaux, sizing | Logique de trading |
| `brainstorm` | Génération de features | Nouvelles fonctionnalités |
| `interface-design` | Design UI/UX | Création de composants |

**Commande pour lire** : `view .claude/skills/{skill}/SKILL.md`

---

## ⚠️ POINTS D'ATTENTION

1. **Conversion °F/°C** : Toujours vérifier `usesFahrenheit(country)`
2. **Parsing brackets** : Plusieurs formats ("34-35°F", "38°F or more", etc.)
3. **CORS** : Aviation API bloqué en frontend
4. **Timezones** : Utiliser la TZ de la ville pour les dates
5. **Edge négatif** : Le marché surestime = pas d'achat

---

## 🎨 DESIGN SYSTEM

### Palette (TailwindCSS custom)
```css
--void: #0a0a0f        /* Background principal */
--surface-3: #1a1a24   /* Cartes */
--ink-primary: #e8e8ed /* Texte principal */
--signal: #00ff88      /* Accent positif */
--caution: #ffcc00     /* Warning */
--negative: #ff4466    /* Erreur */
```

### Principes
- Dark mode first
- Hiérarchie par contraste subtil
- Mono pour les données
- Sans-serif pour le texte
- Animations < 200ms

---

## 📝 CONVENTIONS

### Code
- JavaScript ES6+ (pas TypeScript)
- Composants fonctionnels + hooks
- Services isolés dans `/services`
- Constants dans `/constants`

### Commits
```
feat: Nouvelle fonctionnalité
fix: Correction de bug
refactor: Refactoring sans changement fonctionnel
style: CSS/UI uniquement
docs: Documentation
```

### Fichiers
- PascalCase pour composants : `MarketCard.jsx`
- camelCase pour utilitaires : `formatDate.js`
- kebab-case pour assets : `icon-weather.svg`

---

## 🔮 ROADMAP

### Phase 1 - MVP (Actuel)
- [x] Fetch marchés Polymarket
- [x] Multi-modèle météo
- [x] Calcul d'edge
- [x] UI Dashboard

### Phase 2 - Amélioration
- [ ] Alertes in-app
- [ ] Filtres avancés
- [ ] Export CSV
- [ ] Mode sombre toggle

### Phase 3 - Extension
- [ ] Prévisions horaires
- [ ] Historique de précision
- [ ] Backtesting
- [ ] Widget compact

---

## 🆘 TROUBLESHOOTING

| Problème | Solution |
|----------|----------|
| "0 marchés trouvés" | Vérifier les slugs dans polymarket.js |
| "No forecast for X" | Vérifier le mapping ville dans cities.js |
| CORS error | Utiliser le proxy Vite pour dev |
| Edge = NaN | Debug parseBracket() et detectUnit() |
| Mauvaise température | Vérifier conversion °F/°C |

---

## 📚 RESSOURCES

- [Open-Meteo Docs](https://open-meteo.com/en/docs)
- [Polymarket API (non officielle)](https://gamma-api.polymarket.com)
- [NWS API](https://www.weather.gov/documentation/services-web-api)
- [ECMWF vs GFS](https://windy.app/blog/ecmwf-vs-gfs-differences-accuracy.html)
