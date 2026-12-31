import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="grid w-full overflow-hidden rounded-[2rem] border border-border bg-background shadow-[0_20px_80px_rgba(63,45,24,0.08)] lg:grid-cols-[1fr_1fr]">
      <div className="p-8 sm:p-10">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Welcome back</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Log in to PixelMart</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Access your dashboard, purchases, and saved products.
        </p>

        <form className="mt-8 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
            <input type="email" placeholder="you@example.com" className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
            <input type="password" placeholder="Enter your password" className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" />
          </div>
          <button type="button" className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Log in
          </button>
          <button type="button" className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground hover:bg-secondary">
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          New to PixelMart?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <div className="hidden bg-[linear-gradient(135deg,#efe4d2_0%,#f8f4ee_45%,#dfe9e3_100%)] dark:bg-[linear-gradient(135deg,#2a2520_0%,#201f1d_45%,#1d2522_100%)] p-10 lg:flex lg:flex-col lg:justify-end">
        <p className="max-w-sm font-heading text-3xl font-semibold leading-tight text-foreground">
          Discover quality digital products from creators you can trust.
        </p>
        <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
          Secure checkout, instant downloads, and a dashboard that keeps everything in one place.
        </p>
      </div>
    </div>
  );
}
