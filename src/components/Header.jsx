import { RefreshCw, Zap, Radio } from 'lucide-react';
import { formatTime } from '../utils/formatting';

export function Header({
  lastUpdate,
  autoRefresh,
  secondsUntilRefresh,
  onToggleAutoRefresh,
  onRefresh,
  loading,
  isLive = true,
}) {
  return (
    <header className="sticky top-0 z-50">
      {/* Gradient blur backdrop */}
      <div className="absolute inset-0 bg-gradient-to-b from-void/95 via-void/90 to-void/80 backdrop-blur-xl" />

      {/* Bottom border with glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-surface-4 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Left: Brand */}
        <div className="flex items-center gap-4">
          {/* Logo mark */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-lg bg-signal/10 flex items-center justify-center border border-signal/20">
                <Zap className="w-4 h-4 text-signal" />
              </div>
              {isLive && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-signal signal-dot-pulse" />
              )}
            </div>

            <div className="hidden sm:block">
              <h1 className="text-base font-semibold text-ink-primary tracking-tight">
                Weather Scanner
              </h1>
              <p className="text-xxs text-ink-muted font-medium -mt-0.5">
                Polymarket Edge Detection
              </p>
            </div>
          </div>
        </div>

        {/* Center: Status (desktop) */}
        <div className="hidden md:flex items-center gap-6">
          {isLive && (
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-signal animate-pulse" />
              <span className="text-xs font-medium text-signal">LIVE</span>
            </div>
          )}

          {lastUpdate && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-muted">Last sync</span>
              <span className="text-xs font-mono text-ink-secondary">
                {formatTime(lastUpdate)}
              </span>
            </div>
          )}
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-2">
          {/* Auto-refresh toggle */}
          <button
            onClick={onToggleAutoRefresh}
            className={`
              flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium
              transition-all duration-200
              ${autoRefresh
                ? 'bg-signal/10 text-signal border border-signal/20 glow-signal'
                : 'text-ink-muted hover:text-ink-secondary border border-transparent hover:bg-surface-4'
              }
            `}
          >
            <span className="hidden sm:inline">Auto</span>
            {autoRefresh && (
              <span className="font-mono text-ink-secondary tabular-nums min-w-[2ch]">
                {secondsUntilRefresh}s
              </span>
            )}
          </button>

          {/* Manual refresh */}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="
              flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium
              bg-surface-3 text-ink-secondary
              border border-surface-4 hover:border-surface-5
              hover:text-ink-primary hover:bg-surface-4
              disabled:opacity-40 disabled:cursor-not-allowed
              transition-all duration-200
            "
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </div>
      </div>
    </header>
  );
}
