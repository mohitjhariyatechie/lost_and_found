import { useMutation, useQuery } from '@tanstack/react-query';
import { EmptyState } from '../components/EmptyState.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { queryClient } from '../lib/queryClient.js';
import {
  archiveAdminItem,
  deleteAdminItem,
  fetchAdminItems,
  handoverItem,
  recomputeMatches
} from '../services/admin.js';

export const AdminItemsPage = () => {
  const refreshItemViews = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-items'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-claims'] }),
      queryClient.invalidateQueries({ queryKey: ['items'] }),
      queryClient.invalidateQueries({ queryKey: ['item'] }),
      queryClient.invalidateQueries({ queryKey: ['item-matches'] }),
      queryClient.invalidateQueries({ queryKey: ['claims'] }),
      queryClient.invalidateQueries({ queryKey: ['notifications'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard-items'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard-claims'] }),
      queryClient.invalidateQueries({ queryKey: ['dashboard-notifications'] })
    ]);
  };

  const itemsQuery = useQuery({
    queryKey: ['admin-items'],
    queryFn: () => fetchAdminItems()
  });

  const recomputeMutation = useMutation({
    mutationFn: recomputeMatches,
    onSuccess: refreshItemViews
  });

  const handoverMutation = useMutation({
    mutationFn: ({ itemId, note }) => handoverItem(itemId, note),
    onSuccess: refreshItemViews
  });

  const archiveMutation = useMutation({
    mutationFn: archiveAdminItem,
    onSuccess: refreshItemViews
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminItem,
    onSuccess: refreshItemViews
  });

  const isActionPending =
    recomputeMutation.isPending ||
    handoverMutation.isPending ||
    archiveMutation.isPending ||
    deleteMutation.isPending;

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Admin"
        title="Item Oversight"
        description="Review item state, recompute matches, finalize pickup after physical verification, hide completed history, or permanently remove reports from public search."
      />

      {itemsQuery.isLoading ? (
        <LoadingState title="Loading item oversight" description="Fetching item states and handover actions." />
      ) : itemsQuery.data?.data?.length ? (
        <div className="space-y-4">
          {itemsQuery.data.data.map((item) => (
            <div key={item._id} className="panel noise-mask flex flex-col gap-4 p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <div className="text-sm uppercase tracking-wide text-muted">{item.type}</div>
                  <h2 className="text-xl font-bold text-text">{item.name}</h2>
                  <p className="text-sm text-muted">
                    {item.reportedLocation} · {item.depositLocation || 'No deposit location'}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  className="btn-secondary"
                  type="button"
                  disabled={isActionPending}
                  onClick={() => recomputeMutation.mutate(item._id)}
                >
                  Recompute Matches
                </button>
                {item.currentApprovedClaimId ? (
                  <button
                    className="btn-primary"
                    type="button"
                    disabled={isActionPending}
                    onClick={() =>
                      handoverMutation.mutate({
                        itemId: item._id,
                        note: 'Confirmed by admin after physical verification.'
                      })
                    }
                  >
                    Confirm Handover
                  </button>
                ) : null}
                {item.status === 'claimed' ? (
                  <button
                    className="btn-ghost"
                    type="button"
                    disabled={isActionPending}
                    onClick={() => {
                      if (
                        !window.confirm(
                          'Hide this claimed item from the admin working list? It will remain stored in history.'
                        )
                      ) {
                        return;
                      }
                      archiveMutation.mutate(item._id);
                    }}
                  >
                    Hide History
                  </button>
                ) : null}
                <button
                  className="btn-secondary border-danger/35 text-danger hover:border-danger/50 hover:text-danger"
                  type="button"
                  disabled={isActionPending}
                  onClick={() => {
                    if (
                      !window.confirm(
                        'Delete this report permanently? This will remove it from public search and also delete linked claims, matches, and item notifications.'
                      )
                    ) {
                      return;
                    }
                    deleteMutation.mutate(item._id);
                  }}
                >
                  Delete Report
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No items available" description="Items will appear here once users start reporting them." />
      )}
    </div>
  );
};
