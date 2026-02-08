import { Sparkles } from 'lucide-react';
import { MarketCard } from './MarketCard';

export function OpportunitiesSection({ markets, showHeader = true }) {
  if (markets.length === 0) return null;

  return (
    <section className="animate-fade-up">
      {showHeader && (
        <div className="section-header">
          <div className="section-accent" />
          <Sparkles className="w-5 h-5 text-signal" />
          <h2 className="section-title">More Opportunities</h2>
          <span className="text-sm font-mono text-ink-muted">
            {markets.length}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start animate-stagger">
        {markets.map((market) => (
          <MarketCard key={market.id} market={market} />
        ))}
      </div>
    </section>
  );
}
