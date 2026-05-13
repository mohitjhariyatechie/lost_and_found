import { useMutation, useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/EmptyState.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { queryClient } from '../lib/queryClient.js';
import { approveClaim, fetchAdminClaims, rejectClaim } from '../services/admin.js';

export const AdminClaimsPage = () => {
  const claimsQuery = useQuery({
    queryKey: ['admin-claims'],
    queryFn: fetchAdminClaims
  });

  const approveMutation = useMutation({
    mutationFn: ({ claimId, note }) => approveClaim(claimId, note),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-claims'] })
  });

  const rejectMutation = useMutation({
    mutationFn: ({ claimId, reason }) => rejectClaim(claimId, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-claims'] })
  });

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Admin"
        title="Claim Review Queue"
        description="Approve or reject claims after validating claimant identity and item ownership details."
      />

      {claimsQuery.isLoading ? (
        <LoadingState title="Loading claim queue" description="Fetching claims awaiting admin review." />
      ) : claimsQuery.data?.length ? (
        <div className="space-y-4">
          {claimsQuery.data.map((claim) => (
            <div key={claim._id} className="panel noise-mask flex flex-col gap-5 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-text">{claim.itemId?.name}</h2>
                  <p className="text-sm text-muted">
                    Claimant: {claim.claimantUserId?.fullName} ({claim.claimantUserId?.rollNumber})
                  </p>
                </div>
                <StatusBadge status={claim.status} />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                    Identifying Description
                  </div>
                  <p className="mt-2 text-sm leading-7 text-text">{claim.identifyingDescription}</p>
                </div>
                <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                    Loss Context
                  </div>
                  <p className="mt-2 text-sm leading-7 text-text">{claim.lossContext}</p>
                </div>
              </div>

              {claim.status === 'pending' ? (
                <div className="flex flex-wrap gap-3">
                  <button
                    className="btn-primary"
                    type="button"
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    onClick={() =>
                      approveMutation.mutate({
                        claimId: claim._id,
                        note: 'Identity and item details verified.'
                      })
                    }
                  >
                    Approve
                  </button>
                  <button
                    className="btn-secondary"
                    type="button"
                    disabled={approveMutation.isPending || rejectMutation.isPending}
                    onClick={() =>
                      rejectMutation.mutate({
                        claimId: claim._id,
                        reason: 'Proof does not match the reported item.'
                      })
                    }
                  >
                    Reject
                  </button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No pending claims"
          description="When users submit claims on found items, they will appear here for review."
        />
      )}
    </div>
  );
};
