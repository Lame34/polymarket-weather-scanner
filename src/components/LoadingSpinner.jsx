import { Radio } from 'lucide-react';

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center py-32">
      {/* Radar-style loader */}
      <div className="relative w-20 h-20 mb-8">
        {/* Outer ring */}
        <div className="absolute inset-0 border-2 border-surface-4 rounded-full" />
        {/* Middle ring */}
        <div className="absolute inset-2 border border-surface-3 rounded-full" />
        {/* Inner ring */}
        <div className="absolute inset-4 border border-surface-3 rounded-full" />

        {/* Scanning beam */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
          <div
            className="absolute top-1/2 left-1/2 w-1/2 h-0.5 origin-left"
            style={{
              background: 'linear-gradient(90deg, rgba(0,255,135,0.8), transparent)',
              animation: 'spin 2s linear infinite',
            }}
          />
        </div>

        {/* Center dot */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-signal signal-dot-pulse" />
        </div>
      </div>

      {/* Text */}
      <div className="flex items-center gap-2 text-ink-secondary">
        <Radio className="w-4 h-4 text-signal animate-pulse" />
        <span className="text-sm font-medium">Scanning markets...</span>
      </div>

      {/* Subtext */}
      <p className="text-xs text-ink-muted mt-2">
        Fetching weather data & market prices
      </p>
    </div>
  );
}
