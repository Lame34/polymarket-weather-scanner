import { Header } from './Header';
import { StatsBar } from './StatsBar';
import { HeroOpportunity } from './HeroOpportunity';
import { OpportunitiesSection } from './OpportunitiesSection';
import { AllMarketsSection } from './AllMarketsSection';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';
import { useMarkets } from '../hooks/useMarkets';
import { useAutoRefresh } from '../hooks/useAutoRefresh';

export function Dashboard() {
  const { markets, loading, error, lastUpdate, stats, refresh } = useMarkets();

  const {
    enabled: autoRefreshEnabled,
    toggle: toggleAutoRefresh,
    secondsUntilRefresh,
    manualRefresh,
  } = useAutoRefresh(refresh);

  // Get top opportunity for hero section
  const topOpportunity = markets.find(m => m.analysis && m.analysis.edge >= 0.15);
  const otherOpportunities = markets.filter(m =>
    m.analysis && m.analysis.edge >= 0.10 && m !== topOpportunity
  );

  return (
    <div className="min-h-screen bg-void text-ink-primary">
      <Header
        lastUpdate={lastUpdate}
        autoRefresh={autoRefreshEnabled}
        secondsUntilRefresh={secondsUntilRefresh}
        onToggleAutoRefresh={toggleAutoRefresh}
        onRefresh={manualRefresh}
        loading={loading}
        isLive={true}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Loading State */}
        {loading && markets.length === 0 && (
          <div className="py-32">
            <LoadingSpinner />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="py-20">
            <ErrorState error={error} onRefresh={manualRefresh} />
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && markets.length === 0 && (
          <div className="py-20">
            <EmptyState onRefresh={manualRefresh} />
          </div>
        )}

        {/* Main Content */}
        {markets.length > 0 && (
          <div className="py-8 space-y-12">
            {/* Stats Overview */}
            <StatsBar stats={stats} />

            {/* Hero: Top Opportunity */}
            {topOpportunity && (
              <HeroOpportunity market={topOpportunity} />
            )}

            {/* Other Opportunities */}
            {otherOpportunities.length > 0 && (
              <OpportunitiesSection
                markets={otherOpportunities}
                showHeader={!!topOpportunity}
              />
            )}

            {/* Divider */}
            <div className="divider" />

            {/* All Markets */}
            <AllMarketsSection markets={markets} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-12 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-faint">
            <p className="font-mono">
              Data: Open-Meteo · Polymarket
            </p>
            <p>
              Not financial advice · DYOR
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
