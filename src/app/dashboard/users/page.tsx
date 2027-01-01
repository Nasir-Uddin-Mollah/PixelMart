"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ShieldAlert, ShieldCheck, UserX } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";

type Role = "buyer" | "seller" | "admin";
type AccountStatus = "active" | "blocked";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  accountStatus: AccountStatus;
  image: string | null;
  createdAt: string | null;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function AdminUsersPage() {
  const { data: session, isPending } = authClient.useSession();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (roleFilter) params.set("role", roleFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const qs = params.toString();

      const res = await apiRequest<AdminUser[]>(`/auth/users${qs ? `?${qs}` : ""}`);
      setStatusCode(res.status);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load users.");
        return;
      }
      setUsers(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load users.");
    } finally {
      setLoading(false);
    }
  }, [session, roleFilter, statusFilter, search, reloadKey]);

  useEffect(() => {
    if (!isPending) {
      void load();
    }
  }, [isPending, load]);

  const counts = useMemo(() => {
    return {
      total: users.length,
      admins: users.filter((u) => u.role === "admin").length,
      sellers: users.filter((u) => u.role === "seller").length,
      buyers: users.filter((u) => u.role === "buyer").length,
      blocked: users.filter((u) => u.accountStatus === "blocked").length,
    };
  }, [users]);

  const handleRoleChange = async (user: AdminUser, role: Role) => {
    if (role === user.role) return;
    setActingId(user.id);
    setError("");
    setFeedback("");
    try {
      const res = await apiRequest<AdminUser>(`/auth/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      if (!res.ok || !res.data) {
        setError(res.message || "Could not update role.");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...res.data } : u)));
      setFeedback(`${user.email} is now a ${role}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update role.");
    } finally {
      setActingId(null);
    }
  };

  const handleStatusChange = async (user: AdminUser, accountStatus: AccountStatus) => {
    if (accountStatus === user.accountStatus) return;
    setActingId(user.id);
    setError("");
    setFeedback("");
    try {
      const res = await apiRequest<AdminUser>(`/auth/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ accountStatus }),
      });
      if (!res.ok || !res.data) {
        setError(res.message || "Could not update account status.");
        return;
      }
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...res.data } : u)));
      setFeedback(
        accountStatus === "blocked"
          ? `${user.email} has been blocked.`
          : `${user.email} has been unblocked.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update account status.");
    } finally {
      setActingId(null);
    }
  };

  const currentUserEmail = session?.user?.email;

  return (
    <DashboardPageShell
      eyebrow="Admin"
      title="User management"
      description="View users, change roles, and block or unblock accounts. Changes are enforced by the backend on every request."
    >
      {!isPending && !session ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="font-semibold text-foreground">Please log in</p>
          <Link href="/login" className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
            Log in
          </Link>
        </div>
      ) : isPending || loading ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">Loading users...</div>
      ) : statusCode === 403 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-6 shrink-0 text-destructive" />
            <div>
              <p className="font-heading text-2xl font-semibold text-foreground">Admin access required</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{error || "Only admins can manage users."}</p>
            </div>
          </div>
        </div>
      ) : error && users.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-destructive/20 bg-card p-8">
          <p className="text-sm font-semibold text-destructive">{error}</p>
          <button type="button" onClick={() => setReloadKey((v) => v + 1)} className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard label="Users shown" value={String(counts.total)} />
            <StatCard label="Admins" value={String(counts.admins)} />
            <StatCard label="Sellers" value={String(counts.sellers)} />
            <StatCard label="Buyers" value={String(counts.buyers)} />
            <StatCard label="Blocked" value={String(counts.blocked)} />
          </div>

          <div className="mt-6 grid gap-3 rounded-3xl border border-border bg-card p-4 sm:grid-cols-[1fr_180px_180px_auto] sm:items-end">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Search</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Name or email"
                className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Role</span>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50">
                <option value="">All roles</option>
                <option value="buyer">Buyer</option>
                <option value="seller">Seller</option>
                <option value="admin">Admin</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Status</span>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50">
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="blocked">Blocked</option>
              </select>
            </label>
            <button type="button" onClick={() => { setSearch(""); setRoleFilter(""); setStatusFilter(""); setReloadKey((v) => v + 1); }} className="h-11 rounded-full border border-border px-5 text-sm font-medium text-foreground hover:bg-secondary">
              Reset
            </button>
          </div>

          {feedback ? <p className="mt-5 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">{feedback}</p> : null}
          {error && users.length > 0 ? <p className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p> : null}

          <div className="mt-6 overflow-x-auto rounded-3xl border border-border bg-card">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-secondary/30 text-xs uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => {
                  const isSelf = user.email === currentUserEmail;
                  const busy = actingId === user.id;
                  return (
                    <tr key={user.id} className="align-top">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {(user.name || user.email || "?").charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground">
                              {user.name || "Unnamed user"}
                              {isSelf ? <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">You</span> : null}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={user.role}
                          disabled={busy || isSelf}
                          onChange={(e) => handleRoleChange(user, e.target.value as Role)}
                          className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-60"
                          aria-label={`Change role for ${user.email}`}
                        >
                          <option value="buyer">Buyer</option>
                          <option value="seller">Seller</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${user.accountStatus === "blocked" ? "bg-destructive/10 text-destructive" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
                          {user.accountStatus}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">{formatDate(user.createdAt)}</td>
                      <td className="px-5 py-4">
                        {user.accountStatus === "blocked" ? (
                          <button
                            type="button"
                            disabled={busy || isSelf}
                            onClick={() => handleStatusChange(user, "active")}
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-emerald-500/30 px-4 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/5 disabled:cursor-not-allowed disabled:opacity-60 dark:text-emerald-400"
                          >
                            <ShieldCheck className="size-3.5" />
                            {busy ? "Saving..." : "Unblock"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy || isSelf}
                            onClick={() => handleStatusChange(user, "blocked")}
                            className="inline-flex h-9 items-center gap-2 rounded-full border border-destructive/30 px-4 text-xs font-semibold text-destructive hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <UserX className="size-3.5" />
                            {busy ? "Saving..." : "Block"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {users.length === 0 ? <div className="p-8 text-center text-sm text-muted-foreground">No users found for this filter.</div> : null}
          </div>
        </>
      )}
    </DashboardPageShell>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">{label}</p>
      <p className="mt-3 font-heading text-3xl font-semibold text-foreground">{value}</p>
    </div>
  );
}
