export function SignalBadge({ signal, size = 'default' }) {
  if (!signal) return null;

  const isStrongBuy = signal.label === 'STRONG BUY' || signal.label === 'ACHAT FORT';
  const isBuy = signal.label === 'BUY' || signal.label === 'ACHAT';
  const isWatch = signal.label === 'WATCH' || signal.label === 'SURVEILLER';

  // Style configuration
  let containerStyle = 'bg-surface-4 text-ink-muted border-surface-5';
  let dotStyle = 'bg-ink-muted';
  let glowStyle = '';

  if (isStrongBuy) {
    containerStyle = 'bg-signal/10 text-signal border-signal/25';
    dotStyle = 'bg-signal';
    glowStyle = 'shadow-[0_0_12px_rgba(0,255,135,0.3)]';
  } else if (isBuy) {
    containerStyle = 'bg-signal/5 text-signal-dim border-signal/15';
    dotStyle = 'bg-signal-dim';
  } else if (isWatch) {
    containerStyle = 'bg-caution/10 text-caution border-caution/20';
    dotStyle = 'bg-caution';
  }

  const sizeClasses = size === 'large'
    ? 'px-3.5 py-1.5 text-sm gap-2'
    : 'px-2.5 py-1 text-xs gap-1.5';

  const dotSize = size === 'large' ? 'w-2 h-2' : 'w-1.5 h-1.5';

  return (
    <span className={`
      inline-flex items-center rounded-lg font-semibold border
      ${containerStyle}
      ${sizeClasses}
      ${glowStyle}
    `}>
      <span className={`${dotSize} rounded-full ${dotStyle} ${isStrongBuy ? 'animate-pulse' : ''}`} />
      {signal.label}
    </span>
  );
}
