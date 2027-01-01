"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Package } from "lucide-react";
import {
  formatPrice,
  getEffectivePrice,
  type Product,
} from "@/lib/products";
import { Star } from "lucide-react";

export function ProductCard({ product }: { product: Product }) {
  const [imgError, setImgError] = useState(false);
  const imageUrl = product.images?.[0];
  const effectivePrice = getEffectivePrice(product);
  const hasDiscount =
    product.discountPrice !== undefined && product.discountPrice < product.price;

  return (
    <Link
      href={`/products/${product._id}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-secondary to-secondary/40">
        {imageUrl && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={product.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-secondary via-background to-secondary/60 text-primary/40">
            <Package className="size-12" />
          </div>
        )}

        {hasDiscount ? (
          <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
            Sale
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-primary uppercase">
            {product.category?.name || "Digital product"}
          </span>
          <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
        </div>

        <h3 className="mt-2 line-clamp-2 font-heading text-xl font-semibold text-foreground">
          {product.title}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
          {product.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Star className={`size-3.5 ${product.ratingCount ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50"}`} />
          {product.ratingCount ? (
            <span>
              <span className="font-medium text-foreground">{Number(product.ratingAvg || 0).toFixed(1)}</span>
              {" "}({product.ratingCount})
            </span>
          ) : (
            <span>No reviews yet</span>
          )}
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-border/70 pt-4">
          <div>
            <p className="text-xs text-muted-foreground">
              By {product.seller?.storeName || product.seller?.name || "Seller"}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-lg font-bold text-foreground">
                {formatPrice(effectivePrice)}
              </span>
              {hasDiscount ? (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(product.price)}
                </span>
              ) : null}
            </div>
          </div>
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
            View
          </span>
        </div>
      </div>
    </Link>
  );
}
