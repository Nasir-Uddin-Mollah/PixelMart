"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ShieldAlert } from "lucide-react";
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

export default function AdminOrdersPage() {
  const { data: session, isPending } = authClient.useSession();
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      if (paymentFilter) params.set("paymentStatus", paymentFilter);
      const qs = params.toString();

      const res = await apiRequest<OrdersResponse>(
        `/orders/admin${qs ? `?${qs}` : ""}`
      );
      setStatusCode(res.status);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load platform orders.");
        return;
      }
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load platform orders.");
    } finally {
      setLoading(false);
    }
  }, [session, statusFilter, paymentFilter]);

  useEffect(() => {
    if (!isPending) {
      void load();
    }
  }, [isPending, load]);

  return (
    <DashboardPageShell
      eyebrow="Admin Finance"
      title="Orders & Revenue"
      description="Platform-wide orders and Stripe-verified revenue. Revenue only counts orders confirmed as paid by Stripe."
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
          Loading platform orders...
        </div>
      ) : statusCode === 403 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-6 shrink-0 text-primary" />
            <div>
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                Admin access required
              </h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Only administrators can view platform-wide orders and revenue.
              </p>
            </div>
          </div>
        </div>
      ) : error ? (
        <p className="mt-8 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-3xl border border-primary/25 bg-primary/5 p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                Total revenue
              </p>
              <p className="mt-2 font-heading text-2xl font-semibold text-foreground">
                {formatPrice(data?.stats.totalRevenue || 0)}
              </p>
            </div>
            <StatCard label="Total orders" value={String(data?.stats.totalOrders || 0)} />
            <StatCard label="Paid orders" value={String(data?.stats.paidOrders || 0)} />
            <StatCard label="Pending payment" value={String(data?.stats.pendingOrders || 0)} />
            <StatCard label="Items sold" value={String(data?.stats.totalItemsSold || 0)} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-none"
            >
              <option value="">All order statuses</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="h-10 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-none"
            >
              <option value="">All payment statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>

          {(data?.orders.length || 0) === 0 ? (
            <div className="mt-6 rounded-3xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No orders match the selected filters yet.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {data?.orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-3xl border border-border bg-card p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-foreground">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.status} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <p className="mt-2 text-xs leading-6 text-muted-foreground">
                        Buyer:{" "}
                        <span className="font-medium text-foreground">
                          {order.buyerName} ({order.buyerEmail})
                        </span>{" "}
                        · Seller:{" "}
                        <span className="font-medium text-foreground">
                          {order.sellerStoreName}
                        </span>
                        <br />
                        Placed {formatOrderDate(order.createdAt)}
                        {order.paidAt ? ` · Paid ${formatOrderDate(order.paidAt)}` : ""}
                        {order.transactionId ? (
                          <>
                            {" "}
                            · Ref <span className="font-mono">{order.transactionId}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        {formatPrice(order.totalAmount)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {order.items.map((i) => i.title).join(", ")}
                      </p>
                    </div>
                  </div>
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
