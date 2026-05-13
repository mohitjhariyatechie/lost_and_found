import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { useAuth } from '../features/auth/AuthContext.jsx';

const featureCards = [
  {
    title: 'AI match suggestions',
    description:
      'Surface visually similar lost and found reports so recovery workflows start faster and with better context.'
  },
  {
    title: 'Verified claim handling',
    description:
      'Route every ownership request through structured claim review, approval, and controlled handover.'
  },
  {
    title: 'Operator-ready dashboard',
    description:
      'Give admins a single place to monitor reports, triage claims, and close successful returns.'
  }
];

const workflowSteps = [
  {
    step: '01',
    title: 'Report an item',
    description: 'Create a lost or found entry with structured details and optional image evidence.'
  },
  {
    step: '02',
    title: 'Let AI compare records',
    description: 'The system analyzes images and related metadata to surface possible matches.'
  },
  {
    step: '03',
    title: 'Submit a claim',
    description: 'Potential owners explain why the item belongs to them using the claim workflow.'
  },
  {
    step: '04',
    title: 'Approve and hand over',
    description: 'Admins review the claim, verify identity at pickup, and close the recovery.'
  }
];

const productStats = [
  { label: 'Workflow', value: 'Lost to claimed' },
  { label: 'Experience', value: 'AI SaaS-grade UI' },
  { label: 'Scope', value: 'Students + admins' }
];

export const LandingPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const primaryLink = isAuthenticated ? (isAdmin ? '/admin' : '/dashboard') : '/register';
  const primaryLabel = isAuthenticated ? 'Open App' : 'Get Started';

  return (
    <div className="min-h-screen bg-background text-text">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3 text-text">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary font-heading text-lg font-extrabold text-white shadow-glow">
              k
            </span>
            <span>
              <span className="block text-xl font-extrabold tracking-tight">khojAI</span>
              <span className="block text-xs uppercase tracking-[0.24em] text-muted">
                intelligent recovery portal
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-6 text-sm font-semibold text-muted md:flex">
            <a href="#features" className="hover:text-text">
              Features
            </a>
            <a href="#workflow" className="hover:text-text">
              How it works
            </a>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle compact />
            <Link className="btn-ghost hidden sm:inline-flex" to="/login">
              Login
            </Link>
            <Link className="btn-primary" to={primaryLink}>
              {primaryLabel}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        <section className="grid gap-10 pb-20 pt-8 lg:grid-cols-[1.05fr,0.95fr] lg:items-center">
          <div className="animate-fade-up">
            <div className="k-badge">AI-powered intelligent system</div>
            <h1 className="mt-6 max-w-3xl text-5xl font-extrabold tracking-tight text-text sm:text-6xl">
              khojAI
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              A modern AI-powered lost-and-found system that connects reports, claim verification,
              and office handovers in one professional workflow.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="btn-primary" to={primaryLink}>
                Get Started
              </Link>
              <Link className="btn-secondary" to="/login">
                Login
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {productStats.map((stat) => (
                <div key={stat.label} className="panel noise-mask p-5">
                  <div className="text-sm font-semibold uppercase tracking-[0.16em] text-muted">
                    {stat.label}
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-text">{stat.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-up">
            <div className="panel noise-mask relative overflow-hidden p-6 shadow-lift">
              <div className="absolute -right-12 top-8 h-40 w-40 rounded-full bg-primary/15 blur-3xl" />
              <div className="absolute -left-10 bottom-0 h-36 w-36 rounded-full bg-accent/10 blur-3xl" />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between rounded-[24px] border border-border/70 bg-surfaceAlt/70 p-4">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
                      Live workflow
                    </div>
                    <div className="mt-2 text-2xl font-extrabold text-text">
                      AI-assisted campus recovery
                    </div>
                  </div>
                  <span className="k-badge animate-float">active</span>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="panel p-5">
                    <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                      Lost report
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-text">Student submits item details</h2>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      Structured inputs capture date, location, description, and supporting image.
                    </p>
                  </div>
                  <div className="panel p-5">
                    <div className="text-sm font-semibold uppercase tracking-[0.18em] text-accent">
                      Found report
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-text">Finder deposits item at office</h2>
                    <p className="mt-2 text-sm leading-6 text-muted">
                      Matching runs automatically and the claimant is guided into a verified review flow.
                    </p>
                  </div>
                </div>

                <div className="panel p-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="k-badge">Notifications</span>
                    <span className="k-badge">Claims</span>
                    <span className="k-badge">Handover</span>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-muted">
                    Professional, consistent product UX for students, claimants, and admins across
                    every stage of the recovery lifecycle.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-24 py-12">
          <div className="k-badge">Features</div>
          <div className="mt-4 max-w-2xl">
            <h2 className="text-4xl font-extrabold tracking-tight text-text">
              Built like a modern AI SaaS product, not a plain admin portal.
            </h2>
            <p className="mt-4 text-lg text-muted">
              Every screen is shaped around fast reporting, clean verification, and confident item
              recovery.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {featureCards.map((feature) => (
              <article key={feature.title} className="panel noise-mask p-6">
                <div className="k-badge">khojAI</div>
                <h3 className="mt-5 text-2xl font-bold text-text">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{feature.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 py-12">
          <div className="panel noise-mask overflow-hidden p-8 sm:p-10">
            <div className="k-badge">How it works</div>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight text-text">
              A simple step-based workflow for confident recovery.
            </h2>
            <div className="mt-10 grid gap-5 lg:grid-cols-4">
              {workflowSteps.map((workflowStep) => (
                <article key={workflowStep.step} className="rounded-[24px] border border-border/70 bg-surfaceAlt/60 p-5">
                  <div className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                    {workflowStep.step}
                  </div>
                  <h3 className="mt-4 text-xl font-bold text-text">{workflowStep.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{workflowStep.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-surface/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <div className="text-lg font-extrabold text-text">khojAI</div>
            <p className="mt-1 text-sm text-muted">
              AI-powered campus lost and found workflows with professional review and handover.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm font-semibold">
            <a href="#features" className="text-muted hover:text-text">
              Features
            </a>
            <a href="#workflow" className="text-muted hover:text-text">
              How it works
            </a>
            <Link to="/login" className="text-muted hover:text-text">
              Login
            </Link>
            <Link to="/register" className="text-muted hover:text-text">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
