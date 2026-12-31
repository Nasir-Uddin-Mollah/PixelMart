import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { API_BASE } from "@/lib/api";

export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature") || undefined;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET is not configured on Next.js server." },
      { status: 500 }
    );
  }

  // CRITICAL: raw string body — never req.json() — for signature verification
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature || "", webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    console.error("[stripe webhook] signature failed:", message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.payment_status === "paid") {
          await fulfillOrder(body, signature || "");
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        console.warn(
          `[stripe webhook] payment failed: ${pi.id} (${pi.last_payment_error?.message || "declined"})`
        );
        break;
      }

      default:
        // Safely ignore events we don't handle
        break;
    }
  } catch (err) {
    console.error("[stripe webhook] fulfillment error:", err);
    // Non-200 tells Stripe to retry this event later
    return NextResponse.json(
      { error: "Webhook fulfillment failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}

// Forward verified raw event to Express so MongoDB is updated idempotently
async function fulfillOrder(rawBody: string, signature: string) {
  const res = await fetch(`${API_BASE}/orders/webhook/stripe`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signature,
    },
    body: rawBody,
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Express fulfillment failed (${res.status}): ${text}`);
  }
}
