import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { ItemCard } from '../components/ItemCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatCard } from '../components/StatCard.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { fetchMyClaims } from '../services/claims.js';
import { fetchItems } from '../services/items.js';
import { fetchNotifications } from '../services/notifications.js';

export const DashboardPage = () => {
  const { user } = useAuth();
  const recentItemsQuery = useQuery({
    queryKey: ['dashboard-items'],
    queryFn: () => fetchItems({ mine: 'true', pageSize: '6' })
  });
  const claimsQuery = useQuery({
    queryKey: ['dashboard-claims'],
    queryFn: fetchMyClaims
  });
  const notificationsQuery = useQuery({
    queryKey: ['dashboard-notifications'],
    queryFn: fetchNotifications
  });

  if (recentItemsQuery.isLoading && claimsQuery.isLoading && notificationsQuery.isLoading) {
    return (
      <LoadingState
        title="Loading dashboard"
        description="Preparing your recent reports, claims, and alerts."
      />
    );
  }

  const recentItems = recentItemsQuery.data?.data || [];
  const claims = claimsQuery.data || [];
  const notifications = notificationsQuery.data || [];
  const activeClaims = claims.filter((claim) => claim.status !== 'rejected').length;
  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="User Dashboard"
        title="Track reports and recover items faster"
        description="Create new reports, review claim activity, and stay on top of every item recovery update in one workspace."
        actions={
          <>
            <Link className="btn-primary" to="/items/new">
              Report an Item
            </Link>
            <Link className="btn-secondary" to="/items">
              Browse Items
            </Link>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1.45fr,0.95fr]">
        <section className="panel noise-mask overflow-hidden p-6 sm:p-8">
          <div className="k-badge">Welcome back</div>
          <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-text">
            {user?.fullName}, manage recovery flows with clarity.
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted">
            Keep reporting clean, submit claims with context, and follow approval and handover
            progress without leaving the dashboard.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-border/70 bg-surfaceAlt/70 p-5">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                Next best action
              </div>
              <h3 className="mt-3 text-xl font-bold text-text">Create a new report</h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                Structured item entries help the AI matching layer produce stronger results.
              </p>
            </div>
            <div className="rounded-[24px] border border-border/70 bg-surfaceAlt/70 p-5">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
                Claim flow
              </div>
              <h3 className="mt-3 text-xl font-bold text-text">Monitor review outcomes</h3>
              <p className="mt-2 text-sm leading-7 text-muted">
                Stay updated on approvals, rejections, and handover completion from one place.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <StatCard
            label="My reports"
            value={recentItemsQuery.data?.meta?.total ?? recentItems.length}
            description="Lost and found entries linked to your account."
          />
          <StatCard
            label="Active claims"
            value={activeClaims}
            tone="warning"
            description="Claims still waiting for a final recovery outcome."
          />
          <StatCard
            label="Unread alerts"
            value={unreadNotifications}
            tone="success"
            description="New notifications from matches, claims, or handovers."
          />
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr,0.9fr]">
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
                Recent reports
              </div>
              <h2 className="mt-2 text-2xl font-bold text-text">Your latest lost and found items</h2>
            </div>
            <Link className="btn-ghost" to="/items">
              View all
            </Link>
          </div>

          {recentItems.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {recentItems.map((item) => (
                <ItemCard key={item._id} item={item} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No reports yet"
              description="Your recent lost and found reports will appear here once you add your first item."
              action={
                <Link className="btn-primary" to="/items/new">
                  Create First Report
                </Link>
              }
            />
          )}
        </section>

        <section className="space-y-5">
          <div>
            <div className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
              Live activity
            </div>
            <h2 className="mt-2 text-2xl font-bold text-text">Claims and alerts</h2>
          </div>

          <div className="panel noise-mask p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">Latest claims</h3>
              <Link className="btn-ghost" to="/claims">
                Open claims
              </Link>
            </div>

            {claims.length ? (
              <div className="mt-5 space-y-4">
                {claims.slice(0, 3).map((claim) => (
                  <div key={claim._id} className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-semibold text-text">{claim.itemId?.name}</div>
                        <div className="mt-1 text-sm text-muted">{claim.lossContext}</div>
                      </div>
                      <StatusBadge status={claim.status} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-7 text-muted">
                Claims you submit on found items will appear here.
              </p>
            )}
          </div>

          <div className="panel noise-mask p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-text">Unread notifications</h3>
              <Link className="btn-ghost" to="/notifications">
                Open notifications
              </Link>
            </div>

            {notifications.length ? (
              <div className="mt-5 space-y-3">
                {notifications.slice(0, 3).map((notification) => (
                  <div key={notification._id} className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="font-semibold text-text">{notification.title}</div>
                        <p className="mt-1 text-sm text-muted">{notification.message}</p>
                      </div>
                      {!notification.isRead ? <span className="k-badge">new</span> : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm leading-7 text-muted">
                Match suggestions and claim decisions will appear here when they arrive.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
