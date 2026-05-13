import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { z } from 'zod';
import { Field } from '../components/Field.jsx';
import { LoadingState } from '../components/LoadingState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StatusBadge } from '../components/StatusBadge.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';
import { queryClient } from '../lib/queryClient.js';
import { createClaim } from '../services/claims.js';
import { fetchItem, fetchItemMatches } from '../services/items.js';

const claimSchema = z.object({
  identifyingDescription: z.string().min(5),
  lossContext: z.string().min(5),
  identifyingMarks: z.string().optional()
});

export const ItemDetailPage = () => {
  const { itemId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const itemQuery = useQuery({
    queryKey: ['item', itemId],
    queryFn: () => fetchItem(itemId)
  });
  const matchesQuery = useQuery({
    queryKey: ['item-matches', itemId],
    queryFn: () => fetchItemMatches(itemId)
  });
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(claimSchema),
    defaultValues: {
      identifyingDescription: '',
      lossContext: '',
      identifyingMarks: ''
    }
  });

  const claimMutation = useMutation({
    mutationFn: (values) => createClaim(itemId, values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      await queryClient.invalidateQueries({ queryKey: ['item', itemId] });
    }
  });

  if (itemQuery.isLoading) {
    return <LoadingState title="Loading item detail" description="Fetching report details and related matches." />;
  }

  const item = itemQuery.data;
  const canClaim =
    item?.type === 'found' &&
    item?.status !== 'claimed' &&
    item?.reportedByUserId?._id !== user?.id;
  const imageUrl = item?.imagePath
    ? `${import.meta.env.VITE_API_BASE_URL?.replace('/api/v1', '') || 'http://localhost:4000'}/media/${item.imagePath.replace('storage/items/', '')}`
    : null;

  let claimStateTitle = 'Claim not available';
  let claimStateDescription = 'Claims can only be submitted on eligible found items.';
  if (item?.reportedByUserId?._id === user?.id) {
    claimStateTitle = 'You reported this item';
    claimStateDescription = 'Claims are available only to another account that wants to recover the item.';
  } else if (item?.status === 'claimed') {
    claimStateTitle = 'Recovery closed';
    claimStateDescription = 'This item has already been handed over and marked as claimed.';
  } else if (item?.type === 'lost') {
    claimStateTitle = 'Claims start from found items';
    claimStateDescription = 'Open a matching found item to submit ownership details through the claim flow.';
  }

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow={item.type}
        title={item.name}
        description={item.description}
        actions={<StatusBadge status={item.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1.25fr,0.9fr]">
        <section className="panel noise-mask overflow-hidden">
          {imageUrl ? (
            <div className="h-80 w-full overflow-hidden bg-surfaceAlt">
              <img src={imageUrl} alt={item.name} className="h-full w-full object-cover" />
            </div>
          ) : null}

          <div className="p-6 sm:p-8">
            <dl className="grid gap-5 md:grid-cols-2">
              <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Category</dt>
                <dd className="mt-2 text-base font-semibold text-text">{item.category}</dd>
              </div>
              <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">Reported Date</dt>
                <dd className="mt-2 text-base font-semibold text-text">
                  {new Date(item.reportedDate).toLocaleDateString()}
                </dd>
              </div>
              <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                  Reported Location
                </dt>
                <dd className="mt-2 text-base font-semibold text-text">{item.reportedLocation}</dd>
              </div>
              <div className="rounded-[22px] border border-border/70 bg-surfaceAlt/65 p-4">
                <dt className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                  Deposit Location
                </dt>
                <dd className="mt-2 text-base font-semibold text-text">
                  {item.depositLocation || 'Not applicable'}
                </dd>
              </div>
            </dl>

            <div className="mt-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-text">Possible Matches</h2>
                {matchesQuery.data?.length ? <span className="k-badge">{matchesQuery.data.length} matches</span> : null}
              </div>
              {matchesQuery.isLoading ? (
                <p className="mt-4 text-sm text-muted">Loading matches...</p>
              ) : matchesQuery.data?.length ? (
                <div className="mt-5 space-y-4">
                  {matchesQuery.data.map((match) => (
                    <div key={match._id} className="rounded-[24px] border border-border/70 bg-surfaceAlt/65 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-text">{match.candidateItemId?.name}</div>
                          <div className="mt-1 text-sm text-muted">
                            Match confidence: {Math.round(match.score * 100)}%
                          </div>
                        </div>
                        {match.candidateItemId?._id ? (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => navigate(`/items/${match.candidateItemId._id}`)}
                          >
                            Open match
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm leading-7 text-muted">No suggested matches yet.</p>
              )}
            </div>
          </div>
        </section>

        <aside className="space-y-6">
          {canClaim ? (
            <section className="panel noise-mask p-6">
              <div className="k-badge">Claim flow</div>
              <h2 className="mt-4 text-2xl font-bold text-text">Submit Claim</h2>
              <p className="mt-3 text-sm leading-7 text-muted">
                Explain why this item belongs to you so an admin can verify ownership before pickup.
              </p>

              {claimMutation.isSuccess ? (
                <div className="mt-5 rounded-[22px] border border-success/20 bg-success/10 px-4 py-3 text-sm text-success">
                  Claim submitted successfully. This item now stays under review until the admin
                  verifies and processes the handover.
                </div>
              ) : null}

              <form className="mt-6 space-y-4" onSubmit={handleSubmit((values) => claimMutation.mutate(values))}>
                <Field label="Identifying Description" error={errors.identifyingDescription?.message}>
                  <textarea
                    className="field min-h-28"
                    placeholder="Describe the item and the details only the owner is likely to know."
                    {...register('identifyingDescription')}
                  />
                </Field>
                <Field label="Loss Context" error={errors.lossContext?.message}>
                  <textarea
                    className="field min-h-28"
                    placeholder="Explain when and where you lost it."
                    {...register('lossContext')}
                  />
                </Field>
                <Field label="Identifying Marks" error={errors.identifyingMarks?.message}>
                  <input
                    className="field"
                    placeholder="Scratches, stickers, cover color, custom label..."
                    {...register('identifyingMarks')}
                  />
                </Field>

                {claimMutation.isError ? (
                  <div className="rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
                    {claimMutation.error.message}
                  </div>
                ) : null}

                <button className="btn-primary w-full" type="submit" disabled={claimMutation.isPending}>
                  {claimMutation.isPending ? 'Submitting claim...' : 'Submit Claim'}
                </button>
              </form>
            </section>
          ) : (
            <section className="panel noise-mask p-6">
              <div className="k-badge">Claim status</div>
              <h2 className="mt-4 text-2xl font-bold text-text">{claimStateTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{claimStateDescription}</p>
            </section>
          )}

          <section className="panel noise-mask p-6">
            <div className="k-badge">Workflow</div>
            <h2 className="mt-4 text-2xl font-bold text-text">Recovery lifecycle</h2>
            <div className="mt-5 space-y-4 text-sm leading-7 text-muted">
              <p>Open items are still available for matching and claims.</p>
              <p>Under review means a claim exists and admin validation is in progress.</p>
              <p>Claimed means admin completed physical handover to the approved claimant.</p>
            </div>
            <div className="mt-6">
              <Link className="btn-ghost" to="/claims">
                Open my claims
              </Link>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
