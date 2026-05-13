export const PageHeader = ({ eyebrow, title, description, actions }) => (
  <section className="panel noise-mask relative overflow-hidden px-6 py-7 sm:px-8 sm:py-9">
    <div className="absolute -right-10 top-0 h-36 w-36 rounded-full bg-primary/10 blur-3xl" />
    <div className="absolute -left-10 bottom-0 h-28 w-28 rounded-full bg-accent/10 blur-3xl" />

    <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow ? <div className="k-badge">{eyebrow}</div> : null}
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-text sm:text-5xl">{title}</h1>
        {description ? <p className="mt-4 max-w-3xl text-base leading-7 text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </div>
  </section>
);
