import { ChevronDown, LayoutGrid, ArrowUpDown } from 'lucide-react';
import { useState } from 'react';
import { MarketCard } from './MarketCard';

export function AllMarketsSection({ markets }) {
  const [expanded, setExpanded] = useState(true);
  const [sortBy, setSortBy] = useState('edge');

  const sortedMarkets = [...markets].sort((a, b) => {
    if (sortBy === 'edge') {
      return (b.analysis?.edge || -999) - (a.analysis?.edge || -999);
    }
    if (sortBy === 'volume') {
      return (b.normalized?.volume || 0) - (a.normalized?.volume || 0);
    }
    if (sortBy === 'date') {
      return (a.daysAhead || 0) - (b.daysAhead || 0);
    }
    return 0;
  });

  return (
    <section className="animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-3 group"
        >
          <div className="section-accent" />
          <LayoutGrid className="w-5 h-5 text-ink-muted" />
          <h2 className="section-title">All Markets</h2>
          <span className="text-sm font-mono text-ink-muted bg-surface-3 px-2 py-0.5 rounded">
            {markets.length}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-ink-muted transition-transform duration-200 ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </button>

        {expanded && (
          <div className="flex items-center gap-1 bg-surface-2 rounded-lg p-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-ink-faint ml-2 mr-1" />
            <SortButton active={sortBy === 'edge'} onClick={() => setSortBy('edge')}>
              Edge
            </SortButton>
            <SortButton active={sortBy === 'volume'} onClick={() => setSortBy('volume')}>
              Volume
            </SortButton>
            <SortButton active={sortBy === 'date'} onClick={() => setSortBy('date')}>
              Date
            </SortButton>
          </div>
        )}
      </div>

      {/* Grid */}
      {expanded && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 items-start animate-stagger">
          {sortedMarkets.map((market) => (
            <MarketCard key={market.id} market={market} />
          ))}
        </div>
      )}
    </section>
  );
}

function SortButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-150
        ${active
          ? 'bg-surface-4 text-ink-primary shadow-sm'
          : 'text-ink-muted hover:text-ink-secondary'
        }
      `}
    >
      {children}
    </button>
  );
}
