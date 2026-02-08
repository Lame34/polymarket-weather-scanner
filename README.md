# Polymarket Weather Scanner

A real-time scanner that detects trading opportunities on Polymarket weather markets by comparing market prices with actual weather forecasts.

## How It Works

The scanner identifies **edge** (advantage) by comparing:
- **Market prices**: What traders are betting on Polymarket
- **Weather forecasts**: Real predictions from Open-Meteo API

**Example**: If the weather API predicts 35.2°F with 89% confidence but the market prices "34-35°F" at only 41%, there's a +48% edge → potential buying opportunity.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Configuration

Edit `src/constants/config.js` to configure:

- `USE_MOCK_DATA`: Set to `true` for demo data, `false` for live API
- `AUTO_REFRESH_INTERVAL`: How often to refresh data (default: 60s)
- `MIN_VOLUME_USD`: Minimum volume to display markets

## Signal Thresholds

| Signal | Edge | Color |
|--------|------|-------|
| 🔥 STRONG BUY | > 20% | Green |
| ✅ BUY | > 10% | Light Green |
| ⚠️ WATCH | > 5% | Yellow |
| ➖ PASS | < 5% | Gray |

## Tech Stack

- React 18 + Vite
- TailwindCSS
- Lucide React Icons
- Open-Meteo API (weather data)
- Polymarket Gamma API (market data)

## Project Structure

```
src/
├── components/      # UI components
├── constants/       # Configuration, cities, thresholds
├── hooks/          # React hooks for data fetching
├── services/       # API integrations
└── utils/          # Helper functions
```

## Disclaimer

This is not financial advice. Always do your own research before trading.
