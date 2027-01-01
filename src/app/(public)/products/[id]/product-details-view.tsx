"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  ChevronRight,
  Download,
  Lock,
  Package,
  ShoppingBag,
  ShoppingCart,
  Star,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { API_BASE } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { addToCart, redirectToCheckout } from "@/lib/orders";
import { formatPrice, getEffectivePrice, type Product } from "@/lib/products";
import { ProductReviews } from "@/components/review/product-reviews";

export function ProductDetailsView({ id }: { id: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState(0);
  const [actionLoading, setActionLoading] = useState<"buy" | "cart" | null>(null);
  const [actionError, setActionError] = useState("");
  const [cartAdded, setCartAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(`${API_BASE}/products/${id}`, {
          cache: "no-store",
        });
        const body = await res.json().catch(() => null);

        if (cancelled) return;

        if (!res.ok || !body?.success || !body?.data) {
          setError(body?.message || "This product could not be found.");
          return;
        }

        setProduct(body.data as Product);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load product.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="animate-pulse space-y-6">
          <div className="h-4 w-64 rounded bg-secondary" />
          <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="aspect-[4/3] rounded-[2rem] bg-secondary/70" />
            <div className="space-y-4 rounded-[2rem] border border-border bg-card p-8">
              <div className="h-8 w-3/4 rounded bg-secondary" />
              <div className="h-4 w-40 rounded bg-secondary" />
              <div className="h-12 w-32 rounded bg-secondary" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-border bg-card p-10 text-center shadow-sm">
          <Package className="mx-auto size-12 text-muted-foreground" />
          <h1 className="mt-4 font-heading text-3xl font-semibold text-foreground">
            Product not found
          </h1>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            {error || "This product may have been removed or is no longer available."}
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse all products
          </Link>
        </div>
      </div>
    );
  }

  const images = (product.images || []).filter(Boolean);
  const currentImage = images[activeImage] || images[0];
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    product.discountPrice !== undefined && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;
  const sellerLabel = product.seller?.storeName || product.seller?.name || "PixelMart Seller";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="size-3" />
        <Link href="/explore" className="hover:text-foreground">Explore</Link>
        {product.category ? (
          <>
            <ChevronRight className="size-3" />
            <Link href={`/explore?category=${product.category.slug}`} className="hover:text-foreground">
              {product.category.name}
            </Link>
          </>
        ) : null}
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-secondary via-background to-secondary/60">
              {currentImage && !imgFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentImage}
                  alt={product.title}
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-primary/35">
                  <Package className="size-20" />
                </div>
              )}
            </div>

            {images.length > 1 ? (
              <div className="flex flex-wrap gap-3 border-t border-border/70 p-4">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveImage(idx);
                      setImgFailed(false);
                    }}
                    className={`h-16 w-20 overflow-hidden rounded-xl border-2 ${
                      idx === activeImage ? "border-primary" : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
            <h2 className="font-heading text-2xl font-semibold text-foreground">About this product</h2>
            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-muted-foreground">
              {product.description}
            </p>

            {product.tags?.length ? (
              <div className="mt-6 flex flex-wrap gap-2 border-t border-border/70 pt-5">
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?search=${encodeURIComponent(tag)}`}
                    className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground hover:bg-primary/10 hover:text-primary"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>

          <ProductReviews productId={product._id} />
        </div>

        <div className="space-y-5">
          <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
            {product.category ? (
              <Link
                href={`/explore?category=${product.category.slug}`}
                className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/15"
              >
                {product.category.name}
              </Link>
            ) : null}

            <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight text-foreground sm:text-4xl">
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <Star className={`size-4 ${product.ratingCount ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
              {product.ratingCount ? (
                <span>
                  <span className="font-medium text-foreground">{Number(product.ratingAvg || 0).toFixed(1)}</span>
                  {" "}({product.ratingCount} review{product.ratingCount === 1 ? "" : "s"})
                </span>
              ) : (
                <span>No reviews yet</span>
              )}
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-secondary/50 p-4">
              <div className="flex size-11 items-center justify-center rounded-full bg-primary/15 font-heading text-lg font-semibold text-primary">
                {sellerLabel.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Created by</p>
                <p className="text-sm font-semibold text-foreground">{sellerLabel}</p>
              </div>
            </div>

            <div className="mt-6 border-t border-border/70 pt-6">
              <div className="flex flex-wrap items-end gap-3">
                <span className="font-heading text-4xl font-semibold text-foreground">
                  {formatPrice(effectivePrice)}
                </span>
                {hasDiscount ? (
                  <>
                    <span className="pb-1 text-lg text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                    <span className="mb-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                      {discountPercent}% off
                    </span>
                  </>
                ) : null}
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={async () => {
                    if (!session) {
                      router.push("/login");
                      return;
                    }
                    setActionError("");
                    setCartAdded(false);
                    setActionLoading("buy");
                    try {
                      await redirectToCheckout({
                        type: "product",
                        productIds: [product._id],
                      });
                    } catch (err) {
                      setActionError(
                        err instanceof Error
                          ? err.message
                          : "Could not start checkout."
                      );
                      setActionLoading(null);
                    }
                  }}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  <ShoppingBag className="size-4" />
                  {actionLoading === "buy"
                    ? "Redirecting to Stripe..."
                    : "Buy now with Stripe"}
                </button>

                <button
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={async () => {
                    if (!session) {
                      router.push("/login");
                      return;
                    }
                    setActionError("");
                    setCartAdded(false);
                    setActionLoading("cart");
                    try {
                      await addToCart(product._id);
                      setCartAdded(true);
                    } catch (err) {
                      setActionError(
                        err instanceof Error
                          ? err.message
                          : "Could not add to cart."
                      );
                    } finally {
                      setActionLoading(null);
                    }
                  }}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-60"
                >
                  <ShoppingCart className="size-4" />
                  {actionLoading === "cart" ? "Adding to cart..." : "Add to cart"}
                </button>
              </div>

              {actionError ? (
                <p className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-xs leading-6 text-destructive">
                  {actionError}
                </p>
              ) : null}

              {cartAdded ? (
                <p className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-6 text-foreground">
                  Added to your cart.{" "}
                  <Link href="/cart" className="font-semibold text-primary hover:underline">
                    Go to cart &amp; checkout →
                  </Link>
                </p>
              ) : null}
            </div>

            <ul className="mt-6 space-y-3 border-t border-border/70 pt-6 text-sm text-muted-foreground">
              <li className="flex items-center gap-2.5">
                <Download className="size-4 text-primary" />
                Digital download unlocked right after Stripe payment
              </li>
              <li className="flex items-center gap-2.5">
                <Lock className="size-4 text-primary" />
                Secure Stripe checkout — files protected for buyers only
              </li>
              <li className="flex items-center gap-2.5">
                <BadgeCheck className="size-4 text-primary" />
                Listed by an approved PixelMart creator
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
