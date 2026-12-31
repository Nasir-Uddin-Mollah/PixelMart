// Server Component — do NOT add 'use client' (follows Stripe integration guide)
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { auth } from "@/lib/auth";
import { API_BASE } from "@/lib/api";
import { PageShell } from "@/components/layout/page-shell";
import { formatPrice } from "@/lib/products";
import { DownloadButton } from "@/components/order/download-button";
import { CartRefreshOnMount } from "@/components/order/cart-refresh-on-mount";
import type { Order } from "@/lib/orders";

export default function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  return (
    <PageShell
      eyebrow="Payment Status"
      title="Order confirmation"
      description="We verify your checkout session directly with Stripe on the server before saving your order and unlocking downloads."
    >
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
            <Loader2 className="mx-auto size-10 animate-spin text-primary" />
            <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
              Verifying payment with Stripe...
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please keep this page open. Unlocking your downloads only takes a moment.
            </p>
          </div>
        }
      >
        <PaymentSuccessContent searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function PaymentSuccessContent({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/");

  // Step 1: Retrieve session from Stripe (server-side)
  let session: Stripe.Checkout.Session;
  try {
    session = await stripe.checkout.sessions.retrieve(session_id, {
      expand: ["line_items", "payment_intent"],
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (!process.env.STRIPE_SECRET_KEY?.trim() || message.includes("STRIPE_SECRET_KEY")) {
      return (
        <StatusCard
          tone="error"
          title="Stripe key is not configured"
          description="Add STRIPE_SECRET_KEY=sk_test_... to pixelmart/.env.local (without NEXT_PUBLIC_) and restart the Next.js server."
          sessionId={session_id}
        />
      );
    }
    redirect("/");
  }

  // Step 2: Guard — only 'complete' means the checkout finished
  if (session.status !== "complete") {
    redirect("/payment-cancelled");
  }

  // Step 3: Get Better Auth JWT token to call our Express API
  let token: string | undefined;
  try {
    const tokenRes = await auth.api.getToken({ headers: await headers() });
    token = tokenRes?.token;
  } catch {
    token = undefined;
  }

  if (!token) {
    redirect("/login");
  }

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id || null;

  // Step 4: Save to our database via Express (idempotent + logs to `payments`)
  let orders: Order[] = [];
  let paid = false;
  let errorMessage = "";

  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        ...session.metadata,
        sessionId: session.id,
        transactionId: paymentIntentId,
        customerEmail: session.customer_details?.email || undefined,
        amountPaid: (session.amount_total ?? 0) / 100, // back to dollars
      }),
      cache: "no-store",
    });

    const body = await res.json().catch(() => null);
    if (res.ok && body?.success && body?.data?.paid) {
      paid = true;
      orders = body.data.orders || [];
    } else {
      errorMessage =
        body?.message ||
        "Stripe session is complete but the order could not be confirmed yet.";
    }
  } catch {
    errorMessage =
      "Could not reach the PixelMart backend server. Please make sure the Express server is running and check again.";
  }

  if (!paid) {
    return (
      <StatusCard
        tone="warning"
        title="Payment not confirmed yet"
        description={errorMessage}
        sessionId={session_id}
      />
    );
  }

  // Step 5: Render success UI
  const amountPaidDollars = (session.amount_total ?? 0) / 100;
  const customerEmail = session.customer_details?.email;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <CartRefreshOnMount />

      <div className="rounded-[2rem] border border-border bg-card p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10">
          <CheckCircle2 className="size-9 text-primary" />
        </div>
        <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
          Stripe payment confirmed
        </p>
        <h2 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
          Payment successful!
        </h2>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
          Your order{orders.length > 1 ? "s are" : " is"} saved and your digital downloads are
          unlocked below. You can re-download anytime from <strong>Dashboard → My Orders</strong>.
        </p>

        <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl bg-secondary/60 px-5 py-3 text-sm">
          <span className="text-muted-foreground">Amount paid:</span>
          <span className="text-lg font-bold text-foreground">
            {formatPrice(amountPaidDollars)}
          </span>
          {customerEmail ? (
            <span className="text-xs text-muted-foreground">Receipt: {customerEmail}</span>
          ) : null}
        </div>

        {paymentIntentId ? (
          <p className="mt-3 font-mono text-[11px] text-muted-foreground">
            Transaction ID: {paymentIntentId}
          </p>
        ) : null}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/orders"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Go to My Orders
          </Link>
          <Link
            href="/explore"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Continue exploring
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order._id}
            className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
              <div>
                <p className="text-xs text-muted-foreground">Order number</p>
                <p className="font-mono text-sm font-semibold text-foreground">
                  {order.orderNumber}
                </p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Paid · {formatPrice(order.totalAmount)}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary/40 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Sold by {order.sellerStoreName}
                    </p>
                  </div>
                  <DownloadButton productId={item.productId} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatusCard({
  tone,
  title,
  description,
  sessionId,
}: {
  tone: "warning" | "error";
  title: string;
  description: string;
  sessionId: string;
}) {
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
      <AlertCircle
        className={`mx-auto size-11 ${tone === "error" ? "text-destructive" : "text-amber-500"}`}
      />
      <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted-foreground">
        {description}
      </p>
      <p className="mx-auto mt-2 max-w-lg text-xs text-muted-foreground">
        If you already completed payment on Stripe, do not pay twice — use “Check again” or open My Orders.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={`/payment-success?session_id=${sessionId}`}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Check again
        </Link>
        <Link
          href="/dashboard/orders"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-secondary"
        >
          Go to My Orders
        </Link>
      </div>
    </div>
  );
}
