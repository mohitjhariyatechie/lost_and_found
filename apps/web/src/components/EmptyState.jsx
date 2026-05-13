export const EmptyState = ({ title, description, action }) => (
  <div className="panel noise-mask flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
    <span className="k-badge">Nothing to review</span>
    <h2 className="text-3xl font-bold text-text">{title}</h2>
    <p className="max-w-2xl text-base leading-7 text-muted">{description}</p>
    {action}
  </div>
);
