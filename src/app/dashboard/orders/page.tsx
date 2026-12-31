"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CreditCard, ShoppingBag, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import {
  cancelOrder,
  redirectToCheckout,
  type Order,
  type OrdersResponse,
} from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";
import { DownloadButton } from "@/components/order/download-button";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
  formatOrderDate,
} from "@/components/order/order-status-badges";

type FilterTab = "all" | "pending" | "paid" | "cancelled";

export default function DashboardOrdersPage() {
  const { data: session, isPending } = authClient.useSession();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [actingId, setActingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<OrdersResponse>("/orders/my");
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load your orders.");
        return;
      }
      setOrders(res.data.orders);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your orders.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      void loadOrders();
    }
  }, [isPending, loadOrders]);

  const stats = useMemo(() => {
    const paid = orders.filter((o) => o.paymentStatus === "paid");
    const pending = orders.filter(
      (o) => o.status === "pending" && o.paymentStatus === "unpaid"
    );
    return {
      total: orders.length,
      paidCount: paid.length,
      pendingCount: pending.length,
      totalSpent: paid.reduce((sum, o) => sum + o.totalAmount, 0),
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (filter === "all") return true;
      if (filter === "pending") return o.status === "pending" && o.paymentStatus === "unpaid";
      if (filter === "paid") return o.paymentStatus === "paid";
      return o.status === "cancelled";
    });
  }, [orders, filter]);

  const handlePayNow = async (order: Order) => {
    setActingId(order._id);
    setError("");
    setFeedback("");
    try {
      await redirectToCheckout({ type: "order", orderId: order._id });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment.");
      setActingId(null);
    }
  };

  const handleCancel = async (order: Order) => {
    setActingId(order._id);
    setError("");
    setFeedback("");
    try {
      const updated = await cancelOrder(order._id);
      setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)));
      setFeedback(`Order ${order.orderNumber} was cancelled.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel order.");
    } finally {
      setActingId(null);
    }
  };

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: `All (${orders.length})` },
    { key: "pending", label: `Pending payment (${stats.pendingCount})` },
    { key: "paid", label: `Paid (${stats.paidCount})` },
    { key: "cancelled", label: "Cancelled" },
  ];

  return (
    <DashboardPageShell
      eyebrow="Buyer Dashboard"
      title="My Orders"
      description="Track your purchases, complete pending Stripe payments, and download your paid digital products."
      actions={
        <Link
          href="/cart"
          className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-secondary"
        >
          View cart
        </Link>
      }
    >
      {!isPending && !session ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="font-semibold text-foreground">Please log in</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Log in to view your orders and downloads.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Log in
          </Link>
        </div>
      ) : isPending || loading ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">
          Loading your orders...
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total orders" value={String(stats.total)} />
            <StatCard label="Paid orders" value={String(stats.paidCount)} />
            <StatCard label="Awaiting payment" value={String(stats.pendingCount)} />
            <StatCard label="Total spent" value={formatPrice(stats.totalSpent)} />
          </div>

          {error ? (
            <p className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
          {feedback ? (
            <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">
              {feedback}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap gap-2">
            {filterTabs.map((tab) => (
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

          {filteredOrders.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-border bg-card p-10 text-center">
              <ShoppingBag className="mx-auto size-12 text-primary/50" />
              <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
                {orders.length === 0 ? "No orders yet" : "No orders in this filter"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                {orders.length === 0
                  ? "Browse digital products on Explore and click Buy now to make your first purchase."
                  : "Try a different filter above to see other orders."}
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Explore products
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {filteredOrders.map((order) => {
                const isPendingPayment =
                  order.status === "pending" && order.paymentStatus === "unpaid";
                const isActing = actingId === order._id;

                return (
                  <div
                    key={order._id}
                    className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-5">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-foreground">
                            {order.orderNumber}
                          </span>
                          <OrderStatusBadge status={order.status} />
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Placed {formatOrderDate(order.createdAt)} · Seller:{" "}
                          <span className="font-medium text-foreground">
                            {order.sellerStoreName}
                          </span>
                        </p>
                        {order.transactionId ? (
                          <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                            Payment ref: {order.transactionId}
                          </p>
                        ) : null}
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Order total</p>
                        <p className="text-xl font-bold text-foreground">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      {order.items.map((item) => (
                        <div
                          key={item.productId}
                          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-secondary/40 p-4"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-4">
                            <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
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
                              <Link
                                href={`/products/${item.productId}`}
                                className="font-medium text-foreground hover:text-primary"
                              >
                                {item.title}
                              </Link>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                {formatPrice(item.unitPrice)}
                              </p>
                            </div>
                          </div>

                          {order.paymentStatus === "paid" ? (
                            <DownloadButton productId={item.productId} />
                          ) : null}
                        </div>
                      ))}
                    </div>

                    {isPendingPayment ? (
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
                        <p className="text-xs text-muted-foreground">
                          Payment is not completed yet. Pay securely with Stripe to unlock downloads.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={isActing}
                            onClick={() => handlePayNow(order)}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                          >
                            <CreditCard className="size-3.5" />
                            {isActing ? "Opening Stripe..." : "Pay now"}
                          </button>
                          <button
                            type="button"
                            disabled={isActing}
                            onClick={() => handleCancel(order)}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-60"
                          >
                            <XCircle className="size-3.5" />
                            Cancel order
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              })}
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
