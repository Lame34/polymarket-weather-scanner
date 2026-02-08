export const SIGNAL_THRESHOLDS = {
  STRONG_BUY: 0.20,  // Edge > 20%
  BUY: 0.10,         // Edge > 10%
  WATCH: 0.05,       // Edge > 5%
  PASS: 0            // Edge < 5%
};

export const SIGNALS = {
  STRONG_BUY: {
    label: "ACHAT FORT",
    emoji: "🔥",
    color: "text-signal",
    bgColor: "bg-signal-glow",
    borderColor: "border-signal"
  },
  BUY: {
    label: "ACHAT",
    emoji: "✅",
    color: "text-signal-dim",
    bgColor: "bg-signal/10",
    borderColor: "border-signal-dim"
  },
  WATCH: {
    label: "SURVEILLER",
    emoji: "⚠️",
    color: "text-caution",
    bgColor: "bg-caution/10",
    borderColor: "border-caution"
  },
  PASS: {
    label: "PASSER",
    emoji: "➖",
    color: "text-ink-muted",
    bgColor: "bg-ink-faint/50",
    borderColor: "border-ink-muted"
  }
};

export function getSignal(edge) {
  if (edge >= SIGNAL_THRESHOLDS.STRONG_BUY) return SIGNALS.STRONG_BUY;
  if (edge >= SIGNAL_THRESHOLDS.BUY) return SIGNALS.BUY;
  if (edge >= SIGNAL_THRESHOLDS.WATCH) return SIGNALS.WATCH;
  return SIGNALS.PASS;
}

// Base confidence decreases with time horizon
export const BASE_CONFIDENCE = {
  0: 0.95,  // Aujourd'hui (J+0)
  1: 0.90,  // Demain (J+1)
  2: 0.82,  // J+2
  3: 0.74,  // J+3
  4: 0.65,  // J+4
  5: 0.55,  // J+5
  6: 0.45,  // J+6
  7: 0.35,  // J+7
};
