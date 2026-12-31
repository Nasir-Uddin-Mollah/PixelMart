"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ShieldAlert, ShoppingBag } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import type { OrdersResponse } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  formatOrderDate,
} from "@/components/order/order-status-badges";

export default function SellerOrdersPage() {
  const { data: session, isPending } = authClient.useSession();
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [filter, setFilter] = useState<"all" | "paid" | "pending">("all");

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<OrdersResponse>("/orders/seller");
      setStatusCode(res.status);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load store orders.");
        return;
      }
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load store orders.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      void load();
    }
  }, [isPending, load]);

  const orders = (data?.orders || []).filter((o) => {
    if (filter === "paid") return o.paymentStatus === "paid";
    if (filter === "pending") return o.status === "pending" && o.paymentStatus === "unpaid";
    return true;
  });

  return (
    <DashboardPageShell
      eyebrow="Seller Dashboard"
      title="Store Orders"
      description="See every order placed for your products. Only Stripe-verified paid orders count toward your sales and earnings."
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
          Loading store orders...
        </div>
      ) : statusCode === 403 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-6 shrink-0 text-primary" />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                Seller access required
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Only approved sellers can view store orders. Buyers can apply to become a seller.
              </p>
              <Link
                href="/become-seller"
                className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
              >
                Apply to become a seller
              </Link>
            </div>
          </div>
        </div>
      ) : error ? (
        <p className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Paid orders" value={String(data?.stats.paidOrders || 0)} />
            <StatCard label="Items sold" value={String(data?.stats.totalItemsSold || 0)} />
            <StatCard
              label="Pending checkout"
              value={String(data?.stats.pendingOrders || 0)}
            />
            <StatCard
              label="Total sales revenue"
              value={formatPrice(data?.stats.totalRevenue || 0)}
            />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {(
              [
                { key: "all", label: "All orders" },
                { key: "paid", label: "Paid" },
                { key: "pending", label: "Awaiting payment" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  filter === tab.key
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:bg-secondary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-border bg-card p-10 text-center">
              <ShoppingBag className="mx-auto size-12 text-primary/50" />
              <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
                No orders yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                When buyers purchase your digital products, their orders will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-3xl border border-border bg-card p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-foreground">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <p className="mt-2 text-sm text-muted-foreground">
                        Buyer:{" "}
                        <span className="font-medium text-foreground">{order.buyerName}</span>{" "}
                        ({order.buyerEmail}) · {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <p className="text-lg font-bold text-foreground">
                      {formatPrice(order.totalAmount)}
                    </p>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={item.productId}
                        className="flex items-center justify-between gap-4 text-muted-foreground"
                      >
                        <span className="text-foreground">{item.title}</span>
                        <span>{formatPrice(item.unitPrice)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </DashboardPageShell>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm">
      <p className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 font-heading text-2xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
