export const LoadingState = ({
  title = 'Loading experience',
  description = 'Preparing the next view for you.',
  fullScreen = false
}) => (
  <div className={fullScreen ? 'flex min-h-screen items-center justify-center px-4' : 'panel p-6'}>
    <div className="panel noise-mask w-full max-w-2xl overflow-hidden p-6">
      <div className="k-badge">KhojAI</div>
      <h2 className="mt-4 text-2xl font-extrabold text-text">{title}</h2>
      <p className="mt-2 text-sm text-muted">{description}</p>

      <div className="mt-6 space-y-3">
        <div className="loading-bar h-4 w-40" />
        <div className="loading-bar h-4 w-full" />
        <div className="loading-bar h-4 w-10/12" />
        <div className="loading-bar h-24 w-full rounded-card" />
      </div>
    </div>
  </div>
);
