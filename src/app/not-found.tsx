import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[linear-gradient(180deg,#fbf7f0_0%,#f2ece2_100%)] dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#161513_100%)] px-4">
      <div className="max-w-md rounded-[2rem] border border-border bg-background p-8 text-center shadow-sm">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">404</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          The page you’re looking for doesn’t exist or has been moved.
        </p>
        <Link href="/" className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          Back to home
        </Link>
      </div>
    </div>
  );
}
