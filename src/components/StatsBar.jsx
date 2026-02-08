import { BarChart3, Zap, DollarSign, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercent } from '../utils/formatting';

export function StatsBar({ stats }) {
  return (
    <div className="animate-fade-up">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          icon={BarChart3}
          label="Markets"
          value={stats.totalMarkets}
        />
        <StatCard
          icon={Zap}
          label="Opportunities"
          value={stats.opportunities}
          highlight={stats.opportunities > 0}
        />
        <StatCard
          icon={DollarSign}
          label="Total Volume"
          value={formatCurrency(stats.totalVolume, true)}
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Edge"
          value={formatPercent(stats.avgEdge, { showSign: true, decimals: 1 })}
          highlight={stats.avgEdge >= 0.10}
          negative={stats.avgEdge < 0}
        />
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, highlight = false, negative = false }) {
  return (
    <div className={`
      relative p-4 rounded-xl
      bg-surface-2/80 backdrop-blur-sm
      border transition-colors duration-200
      ${highlight
        ? 'border-signal/20 bg-signal/5'
        : negative
          ? 'border-negative/20 bg-negative/5'
          : 'border-surface-4/50 hover:border-surface-5'
      }
    `}>
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-4 h-4 ${
          highlight ? 'text-signal' : negative ? 'text-negative' : 'text-ink-muted'
        }`} />
        <span className="text-xs text-ink-muted font-medium">{label}</span>
      </div>
      <p className={`
        text-2xl font-bold font-mono tabular-nums
        ${highlight ? 'text-signal' : negative ? 'text-negative' : 'text-ink-primary'}
      `}>
        {value}
      </p>
    </div>
  );
}
