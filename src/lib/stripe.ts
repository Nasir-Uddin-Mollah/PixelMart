import "server-only";
import Stripe from "stripe";

let cached: Stripe | null = null;

function getStripeInstance(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

  if (!secretKey) {
    throw new Error(
      "Stripe secret key is not configured. Add STRIPE_SECRET_KEY=sk_test_... to pixelmart/.env.local (without NEXT_PUBLIC_) and restart the frontend server."
    );
  }

  if (!cached) {
    // Uses the SDK's pinned API version by default
    cached = new Stripe(secretKey);
  }

  return cached;
}

// Shared Stripe instance — lazy proxy so builds without the key still succeed,
// and `import { stripe } from "@/lib/stripe"` works just like the guide.
export const stripe: Stripe = new Proxy({} as Stripe, {
  get(_target, prop, receiver) {
    const instance = getStripeInstance();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
