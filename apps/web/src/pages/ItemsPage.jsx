import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState.jsx';
import { FilterBar } from '../components/FilterBar.jsx';
import { ItemCard } from '../components/ItemCard.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { queryClient } from '../lib/queryClient.js';
import { deleteAdminItem } from '../services/admin.js';
import { fetchItems } from '../services/items.js';

export const ItemsPage = () => {
  const { isAdmin } = useAuth();
  const [filters, setFilters] = useState({});
  const itemsQuery = useQuery({
    queryKey: ['items', filters],
    queryFn: () => fetchItems(filters)
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminItem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['items'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-items'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-claims'] }),
        queryClient.invalidateQueries({ queryKey: ['claims'] }),
        queryClient.invalidateQueries({ queryKey: ['notifications'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-items'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-claims'] }),
        queryClient.invalidateQueries({ queryKey: ['dashboard-notifications'] })
      ]);
    }
  });

  return (
    <div>
      <PageHeader
        eyebrow="Items"
        title="Browse lost and found reports"
        description="Filter the central item registry and open any report to inspect details, matches, and claims."
        actions={
          <Link className="btn-primary" to="/items/new">
            New Report
          </Link>
        }
      />

      <FilterBar value={filters} onChange={setFilters} />

      {itemsQuery.isLoading ? (
        <LoadingState title="Loading item registry" description="Fetching the latest lost and found reports." />
      ) : (
        <div className="page-shell">
          <section className="panel noise-mask flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
                Search results
              </div>
              <div className="mt-2 text-2xl font-bold text-text">
                {itemsQuery.data?.meta?.total ?? itemsQuery.data?.data?.length ?? 0} items available
              </div>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-muted">
              Browse reports, inspect item detail pages, and review possible matches before starting
              a claim.
            </p>
          </section>

          {itemsQuery.data?.data?.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {itemsQuery.data.data.map((item) => (
                <ItemCard
                  key={item._id}
                  item={item}
                  footerAction={
                    isAdmin ? (
                      <button
                        className="btn-secondary w-full border-danger/35 text-danger hover:border-danger/50 hover:text-danger"
                        type="button"
                        disabled={deleteMutation.isPending}
                        onClick={() => {
                          if (
                            !window.confirm(
                              'Delete this report permanently? This will remove it from the Items page and also delete linked claims, matches, and item notifications.'
                            )
                          ) {
                            return;
                          }

                          deleteMutation.mutate(item._id);
                        }}
                      >
                        Delete Report
                      </button>
                    ) : null
                  }
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="No matching items"
              description="Try different filters or create a new report if the item is not listed yet."
              action={
                <Link className="btn-primary" to="/items/new">
                  Report an Item
                </Link>
              }
            />
          )}
        </div>
      )}
    </div>
  );
};
