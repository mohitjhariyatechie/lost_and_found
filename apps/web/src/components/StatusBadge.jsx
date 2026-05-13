const statusStyles = {
  open: 'border-primary/20 bg-primary/10 text-primary',
  under_review: 'border-warning/20 bg-warning/10 text-warning',
  claimed: 'border-success/20 bg-success/10 text-success',
  pending: 'border-warning/20 bg-warning/10 text-warning',
  approved: 'border-success/20 bg-success/10 text-success',
  rejected: 'border-danger/20 bg-danger/10 text-danger'
};

export const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] ${
      statusStyles[status] || 'border-border bg-surfaceAlt text-muted'
    }`}
  >
    {status?.replace(/_/g, ' ')}
  </span>
);
