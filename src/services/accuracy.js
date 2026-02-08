/**
 * Prediction accuracy tracking via localStorage.
 *
 * Logs every prediction so we can later compare against actual results
 * from Wunderground resolution and compute win rate, Brier score, etc.
 *
 * Storage key: 'pws_predictions'
 * Format: array of PredictionEntry
 */

const STORAGE_KEY = 'pws_predictions';
const MAX_ENTRIES = 500;

/**
 * Log a prediction for a market.
 * Call this once per market analysis (useMarkets does it automatically).
 */
export function logPrediction(market, analysis, forecast) {
  if (!analysis || !market) return;

  const entry = {
    ts: Date.now(),
    marketId: market.id,
    city: market.city?.name || '',
    date: market.targetDate instanceof Date
      ? market.targetDate.toISOString().split('T')[0]
      : String(market.targetDate || ''),
    daysAhead: analysis.daysAhead,
    predictedTemp: analysis.predictedTemp,
    bracket: analysis.bracket,
    bracketMin: analysis.bracketMin,
    bracketMax: analysis.bracketMax,
    confidence: Math.round(analysis.confidence * 1000) / 1000,
    edge: Math.round(analysis.edge * 1000) / 1000,
    marketPrice: analysis.marketPrice,
    signal: analysis.signal?.label || '',
    hasEnsemble: analysis.hasEnsemble || false,
    modelCount: forecast?.models?.length || 0,
    modelAgreement: analysis.modelAgreement,
    unit: analysis.unit,
    // Filled in later when market resolves
    actualTemp: null,
    resolved: false,
    wasCorrect: null,
  };

  const entries = getEntries();

  // Avoid duplicates: same marketId + date
  const existingIdx = entries.findIndex(
    e => e.marketId === entry.marketId && e.date === entry.date
  );
  if (existingIdx >= 0) {
    // Update with latest prediction (prices/confidence may change)
    entries[existingIdx] = { ...entries[existingIdx], ...entry, ts: Date.now() };
  } else {
    entries.push(entry);
  }

  // Keep only the last MAX_ENTRIES
  const trimmed = entries.slice(-MAX_ENTRIES);
  saveEntries(trimmed);
}

/**
 * Mark a prediction as resolved with the actual temperature.
 */
export function resolvePrediction(marketId, date, actualTemp) {
  const entries = getEntries();
  let updated = false;

  for (const entry of entries) {
    if (entry.marketId === marketId && entry.date === date && !entry.resolved) {
      entry.actualTemp = actualTemp;
      entry.resolved = true;
      entry.wasCorrect = actualTemp >= entry.bracketMin && actualTemp <= entry.bracketMax;
      updated = true;
    }
  }

  if (updated) saveEntries(entries);
  return updated;
}

/**
 * Get accuracy stats from logged predictions.
 */
export function getAccuracyStats() {
  const entries = getEntries();
  const resolved = entries.filter(e => e.resolved);
  const unresolved = entries.filter(e => !e.resolved);

  if (resolved.length === 0) {
    return {
      totalLogged: entries.length,
      resolved: 0,
      unresolved: unresolved.length,
      winRate: null,
      brierScore: null,
      avgError: null,
      byDaysAhead: {},
    };
  }

  const correct = resolved.filter(e => e.wasCorrect);
  const winRate = correct.length / resolved.length;

  // Brier score: measures calibration of probabilities
  const brierScore = resolved.reduce((sum, e) => {
    const outcome = e.wasCorrect ? 1 : 0;
    return sum + Math.pow(e.confidence - outcome, 2);
  }, 0) / resolved.length;

  // Average temperature error
  const errors = resolved
    .filter(e => e.actualTemp !== null && e.predictedTemp !== null)
    .map(e => Math.abs(e.actualTemp - e.predictedTemp));
  const avgError = errors.length > 0
    ? errors.reduce((a, b) => a + b, 0) / errors.length
    : null;

  // Breakdown by daysAhead
  const byDaysAhead = {};
  for (const e of resolved) {
    const d = e.daysAhead;
    if (!byDaysAhead[d]) byDaysAhead[d] = { correct: 0, total: 0, errors: [] };
    byDaysAhead[d].total++;
    if (e.wasCorrect) byDaysAhead[d].correct++;
    if (e.actualTemp !== null && e.predictedTemp !== null) {
      byDaysAhead[d].errors.push(Math.abs(e.actualTemp - e.predictedTemp));
    }
  }

  for (const d of Object.keys(byDaysAhead)) {
    const group = byDaysAhead[d];
    group.winRate = group.total > 0 ? group.correct / group.total : null;
    group.avgError = group.errors.length > 0
      ? group.errors.reduce((a, b) => a + b, 0) / group.errors.length
      : null;
  }

  return {
    totalLogged: entries.length,
    resolved: resolved.length,
    unresolved: unresolved.length,
    winRate,
    brierScore,
    avgError,
    byDaysAhead,
  };
}

/**
 * Get all logged entries (for export / debug).
 */
export function getEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Clear all prediction history.
 */
export function clearHistory() {
  localStorage.removeItem(STORAGE_KEY);
}

function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // localStorage full — trim aggressively
    const trimmed = entries.slice(-100);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }
}
