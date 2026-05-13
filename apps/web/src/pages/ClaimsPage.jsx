import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/EmptyState.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { fetchMyClaims } from '../services/claims.js';

export const ClaimsPage = () => {
  const claimsQuery = useQuery({
    queryKey: ['claims'],
    queryFn: fetchMyClaims
  });

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Claims"
        title="Your submitted claims"
        description="Track claim review progress and wait for admin approval before pickup."
      />

      {claimsQuery.isLoading ? (
        <LoadingState title="Loading claims" description="Pulling your latest claim review activity." />
      ) : claimsQuery.data?.length ? (
        <div className="space-y-4">
          {claimsQuery.data.map((claim) => (
            <div
              key={claim._id}
              className="panel noise-mask flex flex-col gap-5 p-5 md:flex-row md:items-start md:justify-between"
            >
              <div className="max-w-3xl">
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
                  Claim submission
                </div>
                <h2 className="mt-2 text-2xl font-bold text-text">{claim.itemId?.name}</h2>
                <p className="mt-3 text-sm leading-7 text-muted">{claim.lossContext}</p>
                {claim.reviewNote ? (
                  <div className="mt-4 rounded-[20px] border border-border/70 bg-surfaceAlt/70 p-4 text-sm text-muted">
                    {claim.reviewNote}
                  </div>
                ) : null}
              </div>
              <StatusBadge status={claim.status} />
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No claims submitted"
          description="Claims you submit on found items will appear here."
        />
      )}
    </div>
  );
};
