export function EdgeBar({ edge, showLabel = true, size = 'default' }) {
  const clampedEdge = Math.max(-0.5, Math.min(0.5, edge));
  const percentage = Math.abs(clampedEdge) * 100 * 2; // Scale to 0-100%
  const isPositive = edge >= 0;

  // Determine colors based on edge value
  let barColor = 'bg-ink-faint';
  let textColor = 'text-ink-muted';
  let glowClass = '';

  if (edge >= 0.20) {
    barColor = 'bg-gradient-to-r from-signal-dim to-signal';
    textColor = 'text-signal';
    glowClass = 'shadow-[0_0_20px_-5px_rgba(0,255,135,0.4)]';
  } else if (edge >= 0.10) {
    barColor = 'bg-signal-dim';
    textColor = 'text-signal-dim';
    glowClass = 'shadow-[0_0_12px_-3px_rgba(0,255,135,0.3)]';
  } else if (edge >= 0.05) {
    barColor = 'bg-caution';
    textColor = 'text-caution';
  } else if (edge < 0) {
    barColor = 'bg-negative';
    textColor = 'text-negative';
  }

  const trackHeight = size === 'large' ? 'h-3' : 'h-2';
  const textSize = size === 'large' ? 'text-base' : 'text-sm';

  return (
    <div className="flex items-center gap-3">
      {/* Track */}
      <div className={`flex-1 ${trackHeight} bg-surface-3 rounded-full overflow-hidden`}>
        <div
          className={`
            h-full rounded-full transition-all duration-700 ease-out
            ${barColor}
            ${glowClass}
          `}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      {/* Value */}
      {showLabel && (
        <span className={`
          font-mono font-semibold tabular-nums min-w-[52px] text-right
          ${textSize}
          ${textColor}
        `}>
          {isPositive ? '+' : ''}{(edge * 100).toFixed(0)}%
        </span>
      )}
    </div>
  );
}
