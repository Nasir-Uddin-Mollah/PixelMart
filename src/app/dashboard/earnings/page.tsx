"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ShieldAlert, Wallet } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import type { OrdersResponse } from "@/lib/orders";
import { formatPrice } from "@/lib/products";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";
import {
  PaymentStatusBadge,
  formatOrderDate,
} from "@/components/order/order-status-badges";

export default function SellerEarningsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [data, setData] = useState<OrdersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);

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
        setError(res.message || "Could not load earnings.");
        return;
      }
      setData(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load earnings.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) {
      void load();
    }
  }, [isPending, load]);

  const paidOrders = (data?.orders || []).filter((o) => o.paymentStatus === "paid");
  const pendingValue = (data?.orders || [])
    .filter((o) => o.status === "pending" && o.paymentStatus === "unpaid")
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const averageOrderValue =
    paidOrders.length > 0 ? (data?.stats.totalRevenue || 0) / paidOrders.length : 0;

  return (
    <DashboardPageShell
      eyebrow="Seller Finance"
      title="Earnings"
      description="Your store revenue is calculated strictly from Stripe-confirmed paid orders for your products."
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
          Calculating your earnings...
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
                Only approved sellers can view store earnings.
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
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-3xl border border-primary/25 bg-primary/5 p-5 shadow-sm">
              <p className="text-xs font-semibold tracking-[0.12em] text-primary uppercase">
                Total earned (paid)
              </p>
              <p className="mt-2 font-heading text-3xl font-semibold text-foreground">
                {formatPrice(data?.stats.totalRevenue || 0)}
              </p>
            </div>
            <StatCard label="Paid orders" value={String(data?.stats.paidOrders || 0)} />
            <StatCard label="Items sold" value={String(data?.stats.totalItemsSold || 0)} />
            <StatCard label="Average paid order" value={formatPrice(averageOrderValue)} />
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Unpaid pending checkout value right now: <strong>{formatPrice(pendingValue)}</strong> (not included in earnings until Stripe confirms payment).
          </p>

          <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm">
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Paid earnings breakdown
            </h2>
            {paidOrders.length === 0 ? (
              <div className="py-10 text-center">
                <Wallet className="mx-auto size-10 text-primary/50" />
                <p className="mt-3 text-sm text-muted-foreground">
                  No paid orders yet. Completed Stripe payments will be listed here.
                </p>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground uppercase">
                      <th className="py-3 pr-4 font-semibold">Order</th>
                      <th className="py-3 pr-4 font-semibold">Items</th>
                      <th className="py-3 pr-4 font-semibold">Buyer</th>
                      <th className="py-3 pr-4 font-semibold">Paid at</th>
                      <th className="py-3 pr-4 font-semibold">Status</th>
                      <th className="py-3 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paidOrders.map((order) => (
                      <tr key={order._id} className="border-b border-border/50 last:border-0">
                        <td className="py-3 pr-4 font-mono text-xs text-foreground">
                          {order.orderNumber}
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {order.items.map((i) => i.title).join(", ")}
                        </td>
                        <td className="py-3 pr-4 text-muted-foreground">{order.buyerEmail}</td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground">
                          {formatOrderDate(order.paidAt || order.updatedAt)}
                        </td>
                        <td className="py-3 pr-4">
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </td>
                        <td className="py-3 text-right font-semibold text-foreground">
                          {formatPrice(order.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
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
