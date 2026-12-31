import { Suspense } from "react";
import Link from "next/link";
import { XCircle } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";

export default function PaymentCancelledPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout_group?: string }>;
}) {
  return (
    <PageShell
      eyebrow="Checkout Cancelled"
      title="No payment was completed"
      description="You can safely return to your orders and pay whenever you are ready."
    >
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center text-sm text-muted-foreground shadow-sm">
            Loading checkout status...
          </div>
        }
      >
        <PaymentCancelledContent searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function PaymentCancelledContent({
  searchParams,
}: {
  searchParams: Promise<{ checkout_group?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
      <XCircle className="mx-auto size-12 text-amber-500" />
      <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
        Stripe checkout was cancelled
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
        Nothing was charged to your card. If an order was created before checkout, it
        remains saved with a <strong>Pending</strong> status — open My Orders and click{" "}
        <strong>Pay now</strong> anytime to complete payment.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/dashboard/orders"
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Go to My Orders
        </Link>
        <Link
          href="/explore"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-secondary"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
