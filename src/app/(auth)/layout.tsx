import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f2ece2_100%)] dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#161513_100%)] px-4 py-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col">
        <Link href="/" className="inline-flex w-fit items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <span className="font-heading text-lg font-semibold">P</span>
          </div>
          <div className="leading-none">
            <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
              PixelMart
            </p>
            <p className="mt-0.5 text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Digital marketplace
            </p>
          </div>
        </Link>
        <div className="flex flex-1 items-center justify-center py-10">
          {children}
        </div>
      </div>
    </div>
  );
}
