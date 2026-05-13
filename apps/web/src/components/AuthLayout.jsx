import { Link } from 'react-router-dom';
import { useTheme } from '../features/theme/ThemeContext.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

const authHighlights = [
  'Report lost and found items in a structured workflow.',
  'Use AI-assisted similarity matching to surface likely recoveries.',
  'Track claims, approvals, and office handovers in one place.'
];

export const AuthLayout = ({ eyebrow, title, description, children, footer }) => (
  <AuthLayoutInner eyebrow={eyebrow} title={title} description={description} footer={footer}>
    {children}
  </AuthLayoutInner>
);

const AuthLayoutInner = ({ eyebrow, title, description, children, footer }) => {
  const { theme } = useTheme();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        className={`absolute inset-0 ${theme === 'dark' ? 'bg-spotlight-dark' : 'bg-spotlight-light'} opacity-100`}
      />
      <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-primary/10 to-transparent" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-6 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-text">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-white shadow-glow">
            k
          </span>
          <span>
            <span className="block text-xl font-extrabold tracking-tight">khojAI</span>
            <span className="block text-xs uppercase tracking-[0.24em] text-muted">
              intelligent recovery portal
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Link className="btn-ghost hidden sm:inline-flex" to="/">
            Home
          </Link>
          <ThemeToggle compact />
        </div>
      </header>

      <main className="relative z-10 mx-auto grid min-h-[calc(100vh-96px)] max-w-7xl gap-8 px-4 pb-10 sm:px-6 lg:grid-cols-[1.05fr,0.95fr] lg:px-8">
        <section className="hidden flex-col justify-center lg:flex">
          <div className="k-badge">{eyebrow}</div>
          <h1 className="mt-6 max-w-xl text-5xl font-extrabold tracking-tight text-text">
            Professional item recovery workflows with a modern AI-first interface.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            khojAI unifies reporting, AI matching, claim verification, and office handovers in a
            single SaaS-style experience built for campus operations.
          </p>

          <div className="mt-10 grid gap-4">
            {authHighlights.map((highlight) => (
              <div key={highlight} className="panel noise-mask flex items-start gap-4 p-5">
                <span className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-primary/12 text-sm font-bold text-primary">
                  AI
                </span>
                <p className="text-sm leading-6 text-muted">{highlight}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center py-6 lg:py-12">
          <div className="panel noise-mask w-full max-w-2xl overflow-hidden p-8 sm:p-10">
            <div className="k-badge">{eyebrow}</div>
            <h2 className="mt-4 text-4xl font-extrabold text-text">{title}</h2>
            <p className="mt-3 text-base text-muted">{description}</p>
            <div className="mt-8">{children}</div>
            {footer ? <div className="mt-8 border-t border-border/70 pt-6">{footer}</div> : null}
          </div>
        </section>
      </main>
    </div>
  );
};
