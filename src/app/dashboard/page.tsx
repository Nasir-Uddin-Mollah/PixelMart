import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm font-medium text-primary hover:underline">← Back to home</Link>
        <div className="mt-6 rounded-[2rem] border border-border bg-card p-8 shadow-sm">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Dashboard</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Dashboard coming next</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
            This will become the role-based dashboard (Buyer / Seller / Admin) with protected routes and real data.
          </p>
        </div>
      </div>
    </div>
  );
}
