import { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin, Layers, ShoppingCart, Activity, ExternalLink } from 'lucide-react';
import { SignalBadge } from './SignalBadge';
import { formatCurrency, formatDate } from '../utils/formatting';
import { formatTemp } from '../utils/temperature';

export function MarketCard({ market, compact = false }) {
  const [expanded, setExpanded] = useState(false);
  const { normalized, city, targetDate, analysis, daysAhead, forecast } = market;

  if (!analysis) return null;

  const { bracket, predictedTemp, edge, signal, bracketDistribution, unit, hasEnsemble } = analysis;

  const daysLabel = daysAhead === 0 ? "Auj." : daysAhead === 1 ? 'Demain' : `J+${daysAhead}`;
  const hasModels = forecast?.models && forecast.models.length > 0;
  const isOpportunity = edge >= 0.10;

  // Confiance prévision basée sur l'accord des modèles météo
  const modelConfidence = getModelConfidence(forecast, hasEnsemble);

  return (
    <div className={`
      solid-card p-5 transition-all duration-200
      ${isOpportunity ? 'hover:border-signal/20 hover:bg-surface-3/50' : 'hover:border-surface-5'}
    `}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <MapPin className={`w-4 h-4 shrink-0 ${isOpportunity ? 'text-signal' : 'text-ink-muted'}`} />
          <h3 className="font-semibold text-ink-primary text-sm">{city.name}</h3>
          <span className="text-xs text-ink-faint font-mono">{daysLabel}</span>
        </div>
        <span className="text-xs text-ink-faint font-mono">
          {formatCurrency(normalized.volume, true)}
        </span>
      </div>

      {/* Température prévue */}
      <p className={`text-3xl font-bold font-mono text-center my-3 ${isOpportunity ? 'text-signal' : 'text-ink-primary'}`}>
        {formatTemp(predictedTemp, unit)}
      </p>

      {/* Confiance prévision */}
      <ConfidenceBar confidence={modelConfidence} hasEnsemble={hasEnsemble} />

      {/* Bracket à acheter */}
      <div className={`flex items-center gap-1.5 rounded-lg px-3 py-2 my-3 ${isOpportunity ? 'bg-signal/8' : 'bg-surface-3/40'}`}>
        <ShoppingCart className={`w-3 h-3 ${isOpportunity ? 'text-signal' : 'text-ink-muted'}`} />
        <span className={`text-xs font-medium ${isOpportunity ? 'text-signal' : 'text-ink-secondary'}`}>
          {bracket}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between">
        <SignalBadge signal={signal} />
        <div className="flex items-center gap-2">
          {market.raw?.slug && (
            <a
              href={`https://polymarket.com/event/${market.raw.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-ink-muted hover:text-info transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
          {(hasModels || bracketDistribution) && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1 text-xs text-ink-muted hover:text-ink-secondary transition-colors"
            >
              <Layers className="w-3.5 h-3.5" />
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Détails déroulants */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-surface-4 space-y-4">
          {bracketDistribution && bracketDistribution.length > 0 && (
            <BracketDistribution
              distribution={bracketDistribution}
              outcomePrices={normalized.outcomePrices}
              selectedIndex={analysis.bracketIndex}
            />
          )}
          {hasModels && (
            <ModelDetails models={forecast.models} unit={unit} />
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Calcule la confiance de la prévision basée sur les APIs météo
 */
function getModelConfidence(forecast, hasEnsemble) {
  if (!forecast) return 0;
  const agreement = forecast.ensemble?.agreement || 0;
  const modelCount = forecast.models?.length || 0;

  // Confiance = accord des modèles, boosté si on a l'ensemble
  let conf = agreement;
  if (hasEnsemble) {
    conf = Math.min(1, conf * 1.1); // Léger boost avec ensemble
  }
  if (modelCount < 3) {
    conf *= 0.7; // Pénalité si peu de modèles
  }
  return Math.round(conf * 100);
}

/**
 * Barre de confiance des prévisions
 */
function ConfidenceBar({ confidence, hasEnsemble }) {
  const color = confidence >= 80 ? 'text-signal' :
                confidence >= 60 ? 'text-caution' : 'text-negative';
  const barColor = confidence >= 80 ? 'bg-signal' :
                   confidence >= 60 ? 'bg-caution' : 'bg-negative';

  return (
    <div className="flex items-center gap-2 px-1">
      <Activity className={`w-3 h-3 shrink-0 ${color}`} />
      <div className="flex-1 h-1.5 bg-surface-4 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${confidence}%` }}
        />
      </div>
      <span className={`text-xs font-mono font-semibold ${color}`}>
        {confidence}
      </span>
      {hasEnsemble && <span className="text-xxs text-signal/60">ENS</span>}
    </div>
  );
}

function BracketDistribution({ distribution, outcomePrices, selectedIndex }) {
  const rows = distribution.map(d => {
    const marketPrice = parseFloat(outcomePrices[d.index]) || 0;
    const ourProb = d.probability;
    return { ...d, marketPrice, ourProb, edge: ourProb - marketPrice };
  });

  rows.sort((a, b) => b.ourProb - a.ourProb);
  const visibleRows = rows.filter(r => r.ourProb > 0.01 || r.marketPrice > 0.05);

  return (
    <div>
      <span className="text-xxs text-ink-muted uppercase tracking-wide font-medium">Brackets</span>
      <div className="mt-2 space-y-1">
        {visibleRows.map((row, idx) => {
          const isSelected = row.index === selectedIndex;
          return (
            <div key={idx} className={`flex items-center gap-2 py-0.5 px-2 rounded ${isSelected ? 'bg-signal/8' : ''}`}>
              <span className={`text-xs font-mono w-24 shrink-0 truncate ${isSelected ? 'text-signal font-semibold' : 'text-ink-secondary'}`}>
                {row.bracket}
              </span>
              <div className="flex-1 space-y-0.5">
                <div className="h-1 bg-surface-4 rounded-full overflow-hidden">
                  <div className="h-full bg-info/60 rounded-full" style={{ width: `${Math.max(row.marketPrice * 100, 2)}%` }} />
                </div>
                <div className="h-1 bg-surface-4 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${row.edge > 0.05 ? 'bg-signal' : 'bg-signal/40'}`} style={{ width: `${Math.max(row.ourProb * 100, 2)}%` }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-4 mt-1.5 text-xxs text-ink-faint">
        <span className="flex items-center gap-1"><span className="w-3 h-1 bg-info/60 rounded-full inline-block" /> Marché</span>
        <span className="flex items-center gap-1"><span className="w-3 h-1 bg-signal rounded-full inline-block" /> Modèle</span>
      </div>
    </div>
  );
}

function ModelDetails({ models, unit }) {
  const sortedModels = [...models].sort((a, b) => b.value - a.value);
  const values = models.map(m => m.value);
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  return (
    <div>
      <span className="text-xxs text-ink-muted uppercase tracking-wide font-medium">Modèles</span>
      <div className="mt-2 space-y-1.5">
        {sortedModels.map((model, idx) => {
          const position = ((model.value - minVal) / range) * 100;
          return (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-xxs text-ink-muted w-16 shrink-0 truncate">{model.name}</span>
              <div className="flex-1 h-1 bg-surface-4 rounded-full relative">
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-info shadow-sm"
                  style={{ left: `calc(${position}% - 4px)` }}
                />
              </div>
              <span className="text-xxs font-mono text-ink-primary w-12 text-right">{formatTemp(model.value, unit)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
