import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md rounded-[2rem] border border-border bg-card p-8 text-center shadow-sm">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">403</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Unauthorized</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          You don’t have permission to access this page.
        </p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Go home
        </Link>
      </div>
    </div>
  );
}
