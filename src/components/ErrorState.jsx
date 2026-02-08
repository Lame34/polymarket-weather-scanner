import { RefreshCw, AlertTriangle, WifiOff } from 'lucide-react';

export function ErrorState({ error, onRefresh }) {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center">
      {/* Icon */}
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-2xl bg-negative/10 border border-negative/20 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-negative" />
        </div>
        <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-surface-4 border border-surface-5 flex items-center justify-center">
          <WifiOff className="w-4 h-4 text-ink-faint" />
        </div>
      </div>

      {/* Text */}
      <h3 className="text-lg font-semibold text-ink-primary mb-2">
        Connection error
      </h3>
      <p className="text-ink-muted text-sm max-w-sm mb-4">
        Could not fetch market data. Please check your connection and try again.
      </p>

      {/* Error details */}
      {error && (
        <div className="mb-8 px-4 py-3 rounded-lg bg-negative/5 border border-negative/10 max-w-md">
          <p className="text-negative/80 text-xs font-mono break-all">
            {error}
          </p>
        </div>
      )}

      {/* Action */}
      <button
        onClick={onRefresh}
        className="btn btn-outline"
      >
        <RefreshCw className="w-4 h-4" />
        Try again
      </button>
    </div>
  );
}
