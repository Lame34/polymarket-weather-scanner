import { CONFIG } from '../constants/config';
import { CITIES } from '../constants/cities';

/**
 * Polymarket weather markets are structured as EVENTS with sub-markets.
 * Each event (e.g. "Highest temperature in NYC on February 5?") contains
 * multiple binary Yes/No sub-markets, one per temperature bracket.
 *
 * Strategy: Build event slugs programmatically for known cities + upcoming dates,
 * then fetch each event via GET /events?slug={slug}
 */

// Cities known to have Polymarket weather markets (observed on the site)
// Updated Feb 2026 - expanded list to catch all active markets
const POLYMARKET_CITIES = [
  // US Cities
  'NYC', 'Chicago', 'Miami', 'Seattle', 'Atlanta', 'Dallas',
  'Los Angeles', 'Houston', 'Phoenix', 'Denver', 'Boston',
  'San Francisco', 'Las Vegas', 'Portland', 'Minneapolis',
  // Europe
  'London', 'Paris', 'Berlin', 'Madrid', 'Rome', 'Amsterdam',
  // Asia
  'Seoul', 'Tokyo', 'Singapore', 'Hong Kong',
  // Turkey
  'Ankara',
  // Americas
  'Toronto', 'Buenos Aires', 'Mexico City',
  // Oceania
  'Sydney', 'Melbourne', 'Wellington', 'Auckland',
];

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/**
 * Build slugs for a city + date
 * Polymarket changed their slug format - newer markets include the year
 * Old pattern: "highest-temperature-in-{city}-on-{month}-{day}"
 * New pattern: "highest-temperature-in-{city}-on-{month}-{day}-{year}"
 * We try both formats to maximize compatibility
 */
function buildSlugs(cityName, date) {
  const month = MONTHS[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  const citySlug = cityName.toLowerCase().replace(/\s+/g, '-');

  return [
    `highest-temperature-in-${citySlug}-on-${month}-${day}-${year}`,  // New format with year
    `highest-temperature-in-${citySlug}-on-${month}-${day}`,          // Old format without year
  ];
}

/**
 * Get dates for the next N days
 */
function getUpcomingDates(days = 7) {
  const dates = [];
  const now = new Date();
  // Include today and next N days
  for (let i = 0; i <= days; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

/**
 * Fetch a single event by slug
 */
async function fetchEventBySlug(slug) {
  try {
    const res = await fetch(`${CONFIG.POLYMARKET_API}/events?slug=${slug}`);
    if (!res.ok) return null;

    const data = await res.json();
    const items = Array.isArray(data) ? data : [data];

    if (items.length === 0 || !items[0] || !items[0].title) return null;
    return items[0];
  } catch (e) {
    return null;
  }
}

/**
 * Convert a Polymarket event (with sub-markets) into our unified market format
 *
 * Each sub-market has:
 *   - groupItemTitle: "34-35°F", "38°F or below", etc.
 *   - outcomePrices: ["0.45", "0.55"] (Yes price, No price)
 *   - bestBid, bestAsk, lastTradePrice
 */
function eventToMarket(event) {
  if (!event || !event.markets || event.markets.length === 0) return null;

  const subMarkets = event.markets;

  // Sort by groupItemThreshold if available, otherwise by the bracket values
  const sorted = [...subMarkets].sort((a, b) => {
    const ta = parseFloat(a.groupItemThreshold ?? 999);
    const tb = parseFloat(b.groupItemThreshold ?? 999);
    return ta - tb;
  });

  const outcomes = [];
  const outcomePrices = [];
  let totalVolume = 0;
  let hasActiveMarket = false;

  for (const sub of sorted) {
    const bracket = sub.groupItemTitle || '';
    if (!bracket) continue;

    // The "Yes" price is the probability for this bracket
    let yesPrice = 0;
    try {
      const prices = typeof sub.outcomePrices === 'string'
        ? JSON.parse(sub.outcomePrices)
        : sub.outcomePrices;
      if (Array.isArray(prices) && prices.length > 0) {
        yesPrice = parseFloat(prices[0]);
      }
    } catch (e) {
      yesPrice = 0;
    }

    // If sub-market is still accepting orders, use bestBid/bestAsk midpoint for better price
    if (sub.acceptingOrders && sub.bestBid != null && sub.bestAsk != null) {
      const mid = (sub.bestBid + sub.bestAsk) / 2;
      if (mid > 0) yesPrice = mid;
    }

    if (!sub.closed || sub.acceptingOrders) {
      hasActiveMarket = true;
    }

    outcomes.push(bracket);
    outcomePrices.push(String(yesPrice));
    totalVolume += parseFloat(sub.volume || sub.volumeNum || 0);
  }

  if (outcomes.length === 0) return null;

  // Use the event volume if available (usually more accurate)
  const eventVolume = parseFloat(event.volume || event.volumeNum || 0);

  return {
    id: event.id || event.slug,
    question: event.title || 'Unknown',
    description: event.description || '',
    outcomes,
    outcomePrices,
    volume: String(eventVolume || totalVolume),
    endDate: event.endDate || null,
    active: event.active !== false,
    closed: event.closed === true && !hasActiveMarket,
    slug: event.slug || '',
    image: event.image || null,
  };
}

/**
 * Main function: fetch all weather markets from Polymarket
 * Builds slugs for known cities + upcoming dates, fetches events in parallel
 */
export async function fetchWeatherMarkets() {
  console.log('[Polymarket] Fetching weather markets via event slugs...');

  const dates = getUpcomingDates(7);
  const slugsToTry = [];
  const seenSlugs = new Set();

  for (const city of POLYMARKET_CITIES) {
    for (const date of dates) {
      // buildSlugs returns multiple possible slug formats
      const possibleSlugs = buildSlugs(city, date);
      for (const slug of possibleSlugs) {
        if (!seenSlugs.has(slug)) {
          seenSlugs.add(slug);
          slugsToTry.push({ slug, city, date });
        }
      }
    }
  }

  console.log(`[Polymarket] Checking ${slugsToTry.length} potential event slugs...`);

  // Fetch in batches to avoid overwhelming the API
  const BATCH_SIZE = 25;
  const markets = [];
  const foundSlugs = new Set(); // Avoid duplicates if both formats exist

  for (let i = 0; i < slugsToTry.length; i += BATCH_SIZE) {
    const batch = slugsToTry.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(({ slug }) => fetchEventBySlug(slug))
    );

    for (let j = 0; j < results.length; j++) {
      const result = results[j];
      if (result.status === 'fulfilled' && result.value) {
        const event = result.value;
        // Skip if we already have this event (from different slug format)
        if (foundSlugs.has(event.id)) continue;
        foundSlugs.add(event.id);

        const market = eventToMarket(event);
        if (market && !market.closed) {
          markets.push(market);
        }
      }
    }
  }

  console.log(`[Polymarket] Found ${markets.length} active weather markets`);
  return markets;
}
