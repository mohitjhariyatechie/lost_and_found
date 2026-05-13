const toneStyles = {
  primary: 'text-primary bg-primary/10 border-primary/15',
  success: 'text-success bg-success/10 border-success/15',
  warning: 'text-warning bg-warning/10 border-warning/15',
  danger: 'text-danger bg-danger/10 border-danger/15'
};

export const StatCard = ({ label, value, tone = 'primary', description }) => (
  <div className="panel noise-mask relative overflow-hidden p-5">
    <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/8 blur-2xl" />
    <div className="relative">
      <div
        className={`inline-flex rounded-full border px-3 py-1 text-[0.72rem] font-semibold uppercase tracking-[0.18em] ${
          toneStyles[tone] || toneStyles.primary
        }`}
      >
        {label}
      </div>
      <div className="mt-5 text-4xl font-extrabold tracking-tight text-text">{value}</div>
      {description ? <p className="mt-2 text-sm text-muted">{description}</p> : null}
    </div>
  </div>
);
