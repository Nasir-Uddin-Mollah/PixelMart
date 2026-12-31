import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";

interface DashboardPageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardPageShell({
  eyebrow,
  title,
  description,
  actions,
  children,
}: DashboardPageShellProps) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-8 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-primary hover:underline"
            >
              ← Back to dashboard
            </Link>
            <p className="mt-4 text-sm font-semibold tracking-[0.16em] text-primary uppercase">
              {eyebrow}
            </p>
            <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle />
            {actions}
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
