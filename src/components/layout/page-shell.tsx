interface PageShellProps {
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageShell({
  eyebrow,
  title,
  description,
  children,
}: PageShellProps) {
  return (
    <div>
      <section className="border-b border-border/70 bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-18">
          {eyebrow ? (
            <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-muted-foreground">
            {description}
          </p>
        </div>
      </section>
      {children ? (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          {children}
        </section>
      ) : null}
    </div>
  );
}
