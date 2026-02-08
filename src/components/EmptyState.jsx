import { RefreshCw, CloudOff, Sun } from 'lucide-react';

export function EmptyState({ onRefresh }) {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      {/* Icon */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-2xl bg-surface-3/50 border border-surface-4 flex items-center justify-center">
          <CloudOff className="w-8 h-8 text-ink-muted" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-surface-4 border border-surface-5 flex items-center justify-center">
          <Sun className="w-4 h-4 text-ink-faint" />
        </div>
      </div>

      {/* Text */}
      <h3 className="text-lg font-semibold text-ink-primary mb-2">
        No markets found
      </h3>
      <p className="text-ink-muted text-sm max-w-sm mb-8">
        There are no active weather markets on Polymarket right now.
        Check back later or try refreshing.
      </p>

      {/* Action */}
      <button
        onClick={onRefresh}
        className="btn btn-outline"
      >
        <RefreshCw className="w-4 h-4" />
        Refresh
      </button>
    </div>
  );
}
