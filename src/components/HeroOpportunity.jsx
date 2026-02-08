import { useState } from 'react';
import { ShoppingCart, ChevronDown, ChevronUp, Activity, Layers, ExternalLink } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatting';
import { formatTemp } from '../utils/temperature';

export function HeroOpportunity({ market }) {
  const [expanded, setExpanded] = useState(false);
  const { normalized, city, targetDate, analysis, daysAhead, forecast } = market;

  if (!analysis) return null;

  const { bracket, predictedTemp, signal, unit, hasEnsemble, bracketDistribution } = analysis;

  const daysLabel = daysAhead === 0 ? "Auj." : daysAhead === 1 ? 'Demain' : `J+${daysAhead}`;
  const hasModels = forecast?.models && forecast.models.length > 0;
  const canExpand = hasModels || (bracketDistribution && bracketDistribution.length > 0);

  // Confiance basée sur l'accord des modèles météo
  const modelConfidence = getModelConfidence(forecast, hasEnsemble);
  const confColor = modelConfidence >= 80 ? 'text-signal' :
                    modelConfidence >= 60 ? 'text-caution' : 'text-negative';
  const confBarColor = modelConfidence >= 80 ? 'bg-signal' :
                       modelConfidence >= 60 ? 'bg-caution' : 'bg-negative';

  return (
    <section className="animate-fade-up">
      {/* Section label */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-1.5 h-1.5 rounded-full bg-signal signal-dot-pulse" />
        <span className="text-xs font-semibold text-signal tracking-wide uppercase">
          Meilleure opportunité
        </span>
      </div>

      {/* Hero Card */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-signal/10 via-signal/5 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute top-0 left-0 w-full h-full">
            <div className="absolute top-0 -left-full w-1/2 h-full bg-gradient-to-r from-transparent via-signal/20 to-transparent animate-[scan_4s_ease-in-out_infinite]" />
          </div>
        </div>
        <div className="absolute inset-0 rounded-2xl border border-signal/20" />

        <div className="relative p-6 sm:p-8">
          {/* City + Date + Volume */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-ink-primary mb-1">{city.name}</h3>
              <p className="text-sm text-ink-secondary">
                {formatDate(targetDate, { weekday: true })} · {daysLabel}
              </p>
            </div>
            <span className="text-sm font-mono text-ink-muted">{formatCurrency(normalized.volume, true)}</span>
          </div>

          {/* Big Temperature */}
          <p className="text-5xl sm:text-6xl font-bold font-mono text-signal text-center leading-none mb-2">
            {formatTemp(predictedTemp, unit)}
          </p>
          <p className="text-xs text-ink-muted text-center mb-6 uppercase tracking-wide">
            Prévision {hasEnsemble ? 'ensemble' : 'multi-modèle'}
          </p>

          {/* Confiance prévision */}
          <div className="flex items-center gap-3 mb-6 px-2">
            <Activity className={`w-4 h-4 shrink-0 ${confColor}`} />
            <span className="text-xs text-ink-muted shrink-0">Confiance</span>
            <div className="flex-1 h-2 bg-surface-3/50 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${confBarColor}`}
                style={{ width: `${modelConfidence}%` }}
              />
            </div>
            <span className={`text-sm font-mono font-bold ${confColor}`}>
              {modelConfidence}
            </span>
            {hasEnsemble && <span className="text-xxs text-signal/60">ENS</span>}
          </div>

          {/* Bracket à acheter */}
          <div className="bg-signal/8 border border-signal/20 rounded-xl px-4 py-3 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-signal" />
                <span className="text-sm font-semibold text-signal">Acheter « {bracket} »</span>
              </div>
              {market.raw?.slug && (
                <a
                  href={`https://polymarket.com/event/${market.raw.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-signal/70 hover:text-signal transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span>Polymarket</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Footer: Signal + Expand */}
          <div className="flex items-center justify-between">
            <span className={`
              inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold
              bg-signal/15 text-signal border border-signal/25
            `}>
              <span className="w-2 h-2 rounded-full bg-signal animate-pulse" />
              {signal.label}
            </span>
            {canExpand && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink-secondary transition-colors"
              >
                <Layers className="w-4 h-4" />
                <span>Détails</span>
                {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Détails déroulants */}
          {expanded && (
            <div className="mt-6 pt-6 border-t border-signal/10 space-y-5">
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
      </div>
    </section>
  );
}

function getModelConfidence(forecast, hasEnsemble) {
  if (!forecast) return 0;
  const agreement = forecast.ensemble?.agreement || 0;
  const modelCount = forecast.models?.length || 0;
  let conf = agreement;
  if (hasEnsemble) conf = Math.min(1, conf * 1.1);
  if (modelCount < 3) conf *= 0.7;
  return Math.round(conf * 100);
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
