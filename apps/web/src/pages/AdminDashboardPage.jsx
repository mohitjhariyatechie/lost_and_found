import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { fetchDashboardMetrics } from '../services/admin.js';

export const AdminDashboardPage = () => {
  const metricsQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: fetchDashboardMetrics
  });

  const metrics = metricsQuery.data || {
    totalItems: 0,
    lostItems: 0,
    foundItems: 0,
    pendingClaims: 0,
    successfulReturns: 0
  };

  if (metricsQuery.isLoading) {
    return (
      <LoadingState
        title="Loading operations dashboard"
        description="Fetching admin metrics and current workflow activity."
      />
    );
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Admin"
        title="Operations Dashboard"
        description="Monitor the entire KhojAI workflow, review claims, and confirm handovers."
        actions={
          <>
            <Link className="btn-primary" to="/admin/claims">
              Review Claims
            </Link>
            <Link className="btn-secondary" to="/admin/items">
              Inspect Items
            </Link>
          </>
        }
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Items" value={metrics.totalItems} description="All reports in the system." />
        <StatCard label="Lost Items" value={metrics.lostItems} description="Items waiting for recovery." />
        <StatCard label="Found Items" value={metrics.foundItems} description="Items submitted by finders." />
        <StatCard
          label="Pending Claims"
          value={metrics.pendingClaims}
          tone="warning"
          description="Claims that still need admin review."
        />
        <StatCard
          label="Successful Returns"
          value={metrics.successfulReturns}
          tone="success"
          description="Items fully handed over to owners."
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel noise-mask p-6">
          <div className="k-badge">Admin flow</div>
          <h2 className="mt-4 text-2xl font-bold text-text">Daily recovery operations</h2>
          <div className="mt-5 space-y-4 text-sm leading-7 text-muted">
            <p>Review pending claims as soon as supporting item details are available.</p>
            <p>Approve only after claimant proof and report context align with the found item.</p>
            <p>Use confirm handover only after the office has physically delivered the item.</p>
          </div>
        </section>

        <section className="panel noise-mask p-6">
          <div className="k-badge">Quick actions</div>
          <h2 className="mt-4 text-2xl font-bold text-text">Keep the queue moving</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn-primary" to="/admin/claims">
              Review pending claims
            </Link>
            <Link className="btn-secondary" to="/admin/items">
              Inspect item states
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};
