"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, CreditCard, Package, ShieldCheck, Trash2, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  clearCart,
  fetchCart,
  redirectToCheckout,
  removeFromCart,
  type CartResponse,
} from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export function CartView() {
  const { data: session, isPending } = authClient.useSession();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);

  const loadCart = useCallback(async () => {
    if (!session) {
      setCart(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await fetchCart();
      setCart(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load cart.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      void loadCart();
    }
  }, [isPending, loadCart]);

  const handleRemove = async (productId: string) => {
    setActingId(productId);
    setError("");
    try {
      const updated = await removeFromCart(productId);
      setCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove item.");
    } finally {
      setActingId(null);
    }
  };

  const handleClear = async () => {
    setActingId("clear");
    setError("");
    try {
      const updated = await clearCart();
      setCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear cart.");
    } finally {
      setActingId(null);
    }
  };

  const availableItems = (cart?.items || []).filter((item) => item.isAvailable);

  const handleCheckout = async () => {
    setError("");
    if (availableItems.length === 0) {
      setError("Your cart has no available items to checkout.");
      return;
    }

    setCheckingOut(true);
    try {
      await redirectToCheckout({
        type: "product",
        productIds: availableItems.map((item) => item.productId),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start checkout.");
      setCheckingOut(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground shadow-sm">
        Loading your cart...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
        <Package className="mx-auto size-12 text-primary/50" />
        <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
          Log in to view your cart
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
          Sign in to save digital products to your cart and pay securely with Stripe.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Log in
          </Link>
          <Link
            href="/explore"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-6 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Browse products
          </Link>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
        <Package className="mx-auto size-12 text-primary/50" />
        <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
          Your cart is empty
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
          Explore templates, UI kits, source code, and graphics, then add products to your cart.
        </p>
        {error ? <p className="mt-4 text-sm text-destructive">{error}</p> : null}
        <Link
          href="/explore"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Explore products
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="space-y-4">
        {error ? (
          <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <div className="space-y-3">
          {cart.items.map((item) => (
            <div
              key={item.productId}
              className={`flex flex-col gap-4 rounded-3xl border bg-card p-5 shadow-sm sm:flex-row sm:items-center ${item.isAvailable ? "border-border" : "border-destructive/30"}`}
            >
              <div className="flex flex-1 items-center gap-4">
                <div className="size-20 shrink-0 overflow-hidden rounded-2xl bg-secondary">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-primary uppercase">
                    {item.categoryName || "Digital product"}
                  </p>
                  <Link
                    href={`/products/${item.productId}`}
                    className="mt-1 block font-heading text-lg font-semibold text-foreground hover:text-primary"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">By {item.sellerName}</p>
                  {!item.isAvailable ? (
                    <p className="mt-2 text-xs font-semibold text-destructive">
                      No longer available — please remove before checkout
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">
                    {formatPrice(item.unitPrice)}
                  </p>
                  {item.discountPrice !== undefined && item.discountPrice < item.price ? (
                    <p className="text-xs text-muted-foreground line-through">
                      {formatPrice(item.price)}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  disabled={actingId !== null || checkingOut}
                  onClick={() => handleRemove(item.productId)}
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/5 disabled:opacity-50"
                >
                  {actingId === item.productId ? (
                    <X className="size-3.5" />
                  ) : (
                    <Trash2 className="size-3.5" />
                  )}
                  {actingId === item.productId ? "Removing..." : "Remove"}
                </button>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={actingId !== null || checkingOut}
          onClick={handleClear}
          className="text-xs font-medium text-muted-foreground hover:text-destructive disabled:opacity-50"
        >
          {actingId === "clear" ? "Clearing..." : "Clear entire cart"}
        </button>
      </div>

      <div className="h-fit rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7 lg:sticky lg:top-24">
        <h2 className="font-heading text-xl font-semibold text-foreground">Order summary</h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Available items ({availableItems.length})</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground">
            <span>Payment gateway</span>
            <span className="font-medium text-foreground">Stripe</span>
          </div>
          <div className="flex items-center justify-between border-t border-border/70 pt-4 text-base font-bold text-foreground">
            <span>Total</span>
            <span>{formatPrice(cart.subtotal)}</span>
          </div>
        </div>

        <button
          type="button"
          disabled={checkingOut || availableItems.length === 0}
          onClick={handleCheckout}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          <CreditCard className="size-4" />
          {checkingOut ? "Redirecting to Stripe..." : "Proceed to Stripe checkout"}
        </button>

        <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          Your card details are entered only on Stripe&apos;s secure checkout page — PixelMart never sees or stores card numbers.
        </p>
      </div>
    </div>
  );
}
