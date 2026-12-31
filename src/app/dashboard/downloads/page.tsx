"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Package } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import type { OrderItem, OrdersResponse } from "@/lib/orders";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";
import { DownloadButton } from "@/components/order/download-button";
import { formatOrderDate } from "@/components/order/order-status-badges";

type DownloadEntry = {
  item: OrderItem;
  orderNumber: string;
  paidAt?: string;
  sellerStoreName: string;
};

export default function DashboardDownloadsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState<OrdersResponse["orders"]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<OrdersResponse>("/orders/my");
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load your downloads.");
        return;
      }
      setOrders(res.data.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your downloads.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      void load();
    }
  }, [isPending, load]);

  const downloads = useMemo<DownloadEntry[]>(() => {
    const map = new Map<string, DownloadEntry>();
    for (const order of orders) {
      if (order.paymentStatus !== "paid") continue;
      for (const item of order.items) {
        if (!map.has(item.productId)) {
          map.set(item.productId, {
            item,
            orderNumber: order.orderNumber,
            paidAt: order.paidAt || order.updatedAt,
            sellerStoreName: order.sellerStoreName,
          });
        }
      }
    }
    return Array.from(map.values());
  }, [orders]);

  return (
    <DashboardPageShell
      eyebrow="Buyer Library"
      title="My Downloads"
      description="Every digital file you have paid for, ready to download anytime. Download links are verified by the server on every click."
    >
      {!isPending && !session ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="font-semibold text-foreground">Please log in</p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Log in
          </Link>
        </div>
      ) : isPending || loading ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">
          Loading your library...
        </div>
      ) : error ? (
        <p className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : downloads.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-10 text-center">
          <Package className="mx-auto size-12 text-primary/50" />
          <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
            No purchased files yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
            Once you complete a Stripe payment, your digital products will appear here for instant download.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {downloads.map(({ item, orderNumber, paidAt, sellerStoreName }) => (
            <div
              key={item.productId}
              className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
            >
              <div className="aspect-[16/10] bg-secondary">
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
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-muted-foreground">Sold by {sellerStoreName}</p>
                <Link
                  href={`/products/${item.productId}`}
                  className="mt-1 font-heading text-lg font-semibold text-foreground hover:text-primary"
                >
                  {item.title}
                </Link>
                <p className="mt-2 text-xs text-muted-foreground">
                  Order <span className="font-mono">{orderNumber}</span>
                  <br />
                  Purchased {formatOrderDate(paidAt)}
                </p>
                <div className="mt-auto pt-5">
                  <DownloadButton productId={item.productId} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardPageShell>
  );
}
