export const Field = ({ label, hint, error, children }) => (
  <label className="block space-y-3">
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      {hint ? <span className="text-xs font-semibold text-primary">{hint}</span> : null}
    </div>
    {children}
    {error ? (
      <span className="block rounded-2xl border border-danger/20 bg-danger/10 px-3 py-2 text-sm text-danger">
        {error}
      </span>
    ) : null}
  </label>
);
