# Polymarket Weather Scanner

Scanner en temps réel qui détecte les opportunités de trading sur les marchés météo Polymarket en comparant les prix de marché avec les prévisions météo multi-modèles.

## Principe

Le scanner identifie un **edge** (avantage statistique) en comparant :
- **Prix de marché** : ce que les traders parient sur Polymarket
- **Prévisions météo** : prédictions réelles de 6 modèles (ECMWF, GFS, ICON, GEM, JMA, Météo-France)

**Exemple** : Si les modèles météo prédisent 35.2°F avec 89% de confiance mais que le marché price "34-35°F" à seulement 41%, il y a un edge de +48% → opportunité d'achat.

## Installation

### Prérequis

- [Node.js](https://nodejs.org/) v18 ou supérieur
- npm (inclus avec Node.js)
- Git

### Étapes

```bash
# 1. Cloner le repo
git clone https://github.com/Lame34/polymarket-weather-scanner.git

# 2. Aller dans le dossier
cd polymarket-weather-scanner

# 3. Installer les dépendances
npm install

# 4. Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`.

### Build production

```bash
npm run build
npm run preview
```

## Configuration

Modifier `src/constants/config.js` pour ajuster :

| Paramètre | Défaut | Description |
|-----------|--------|-------------|
| `AUTO_REFRESH_INTERVAL` | `60000` | Intervalle de rafraîchissement (ms) |
| `MIN_VOLUME_USD` | `100` | Volume minimum pour afficher un marché |
| `MAX_MARKETS` | `50` | Nombre max de marchés affichés |
| `POLYMARKET_FEE` | `0.02` | Frais Polymarket (2%) |

## Signaux de trading

| Signal | Edge | Action |
|--------|------|--------|
| ACHAT FORT | > 20% | Entrée agressive |
| ACHAT | > 10% | Entrée standard |
| SURVEILLER | > 5% | Attendre confirmation |
| PASSER | < 5% | Pas d'action |

## Stack technique

- React 18 + Vite
- TailwindCSS
- Lucide React Icons
- Open-Meteo API (données météo multi-modèles)
- Polymarket Gamma API (données de marché)

## Structure du projet

```
src/
├── components/      # Composants UI React
├── constants/       # Configuration, villes, seuils
├── hooks/           # Hooks React (fetch + analyse)
├── services/        # Intégrations API
└── utils/           # Fonctions utilitaires
```

## APIs utilisées

| API | Usage | Authentification |
|-----|-------|-----------------|
| [Open-Meteo](https://open-meteo.com) | Prévisions météo 6 modèles | Aucune (gratuit) |
| [Polymarket Gamma](https://gamma-api.polymarket.com) | Prix des marchés | Aucune |
| [NWS](https://api.weather.gov) | Prévisions officielles US | Aucune |

## Disclaimer

Ceci n'est pas un conseil financier. Faites toujours vos propres recherches avant de trader.
