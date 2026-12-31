import { NextResponse } from "next/server";
import { headers } from "next/headers";
import Stripe from "stripe";
import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { API_BASE } from "@/lib/api";

type PreparedLineItem = {
  name: string;
  unitAmount: number; // cents
  image: string;
};

type PrepareData = {
  paymentGroupId: string;
  checkoutGroupId: string;
  orderIds: string[];
  lineItems: PreparedLineItem[];
  totalAmountCents: number;
  amountDollars: number;
  currency: string;
  buyer: { id: string; email: string };
};

async function callExpress<T>(
  path: string,
  token: string,
  body: Record<string, unknown>
) {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    throw new Error(
      json?.message || `Could not prepare order (${res.status})`
    );
  }
  return json?.data as T;
}

export async function POST(req: Request) {
  let prepared: PrepareData | null = null;
  let token: string | null = null;

  try {
    const h = await headers();
    const origin =
      h.get("origin") || process.env.BETTER_AUTH_URL || "http://localhost:3000";

    const body = await req.json().catch(() => ({}));

    // 1. Get Better Auth session + JWT on the server — never trust client userId
    const session = await auth.api.getSession({ headers: h });
    if (!session?.user) {
      return NextResponse.json(
        { error: "Please log in to continue to checkout." },
        { status: 401 }
      );
    }

    const tokenRes = await auth.api.getToken({ headers: h });
    token = tokenRes?.token || null;
    if (!token) {
      return NextResponse.json(
        { error: "Could not verify your login token. Please log in again." },
        { status: 401 }
      );
    }

    // 2. Ask Express to compute prices from MongoDB and create pending orders
    prepared = await callExpress<PrepareData>(
      "/orders/prepare-checkout",
      token,
      {
        type: body.type,
        productIds: body.productIds,
        productId: body.productId,
        fromCart: body.fromCart,
        orderId: body.orderId,
      }
    );

    if (!prepared || prepared.lineItems.length === 0) {
      throw new Error("No items available for checkout.");
    }

    // 3. Build Stripe line_items with dynamic price_data — ALWAYS cents
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
      prepared.lineItems.map((item) => ({
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: item.unitAmount,
          product_data: {
            name: item.name,
            ...(item.image ? { images: [item.image] } : {}),
          },
        },
      }));

    // 4. Create Stripe Checkout Session — mode: 'payment' for one-time digital goods
    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/payment-cancelled?checkout_group=${prepared.checkoutGroupId}`,
      customer_email: prepared.buyer.email || session.user.email || undefined,
      metadata: {
        userId: prepared.buyer.id,
        buyerId: prepared.buyer.id,
        paymentGroupId: prepared.paymentGroupId,
        checkoutGroupId: prepared.checkoutGroupId,
        type: "digital_product",
        amount: String(prepared.amountDollars),
      },
    });

    // 5. Link Stripe session ID back to pending orders in Express (best-effort)
    try {
      await callExpress("/orders/attach-session", token, {
        orderIds: prepared.orderIds,
        stripeSessionId: checkoutSession.id,
      });
    } catch {
      // Not fatal — metadata.paymentGroupId already links orders to this session
    }

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err) {
    // Roll back temporary pending orders if Stripe session creation failed
    if (prepared && token) {
      try {
        await callExpress("/orders/abandon-checkout", token, {
          checkoutGroupId: prepared.checkoutGroupId,
        });
      } catch {
        // Ignore cleanup errors
      }
    }

    const message =
      err instanceof Error ? err.message : "Could not create checkout session";
    console.error("[checkout_sessions] error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
