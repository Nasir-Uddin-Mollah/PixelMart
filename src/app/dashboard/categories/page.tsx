"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FolderTree, Plus, RefreshCw, ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import type { Category } from "@/lib/products";
import { DashboardPageShell } from "@/components/dashboard/dashboard-page-shell";

export default function AdminCategoriesPage() {
  const { data: session, isPending } = authClient.useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    if (!session) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest<Category[]>("/categories/admin");
      setStatusCode(res.status);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not load categories.");
        return;
      }
      setCategories(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!isPending) void load();
  }, [isPending, load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (clean.length < 2) {
      setError("Category name must be at least 2 characters.");
      return;
    }
    setCreating(true);
    setError("");
    setFeedback("");
    try {
      const res = await apiRequest<Category>("/categories", {
        method: "POST",
        body: JSON.stringify({ name: clean }),
      });
      setStatusCode(res.status);
      if (!res.ok || !res.data) {
        setError(res.message || "Could not create category.");
        return;
      }
      setName("");
      setFeedback(`Category "${res.data.name}" created.`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create category.");
    } finally {
      setCreating(false);
    }
  };

  const toggleStatus = async (cat: Category) => {
    setActingId(cat._id);
    setError("");
    setFeedback("");
    try {
      const res = await apiRequest<Category>(`/categories/${cat._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !cat.isActive }),
      });
      if (!res.ok || !res.data) {
        setError(res.message || "Could not update category.");
        return;
      }
      setCategories((prev) => prev.map((c) => (c._id === cat._id ? { ...c, ...res.data } : c)));
      setFeedback(`"${cat.name}" is now ${res.data.isActive ? "active" : "inactive"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update category.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <DashboardPageShell
      eyebrow="Admin"
      title="Category management"
      description="Create and manage product categories used across the marketplace. Inactive categories are hidden from public Explore filters and new product selection."
      actions={
        <button type="button" onClick={() => void load()} className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-medium text-foreground hover:bg-secondary">
          <RefreshCw className="size-4" />
          Refresh
        </button>
      }
    >
      {!isPending && !session ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <p className="font-semibold text-foreground">Please log in</p>
          <Link href="/login" className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground">Log in</Link>
        </div>
      ) : isPending || loading ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">Loading categories...</div>
      ) : statusCode === 403 ? (
        <div className="mt-8 rounded-3xl border border-border bg-card p-8">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 size-6 shrink-0 text-destructive" />
            <div>
              <p className="font-heading text-2xl font-semibold text-foreground">Admin access required</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{error || "Only admins can manage categories."}</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm font-semibold text-foreground">Add a category</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">Use a clear name buyers will recognize (e.g. UI Kits, Templates, Icons).</p>
            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-foreground">Category name</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. UI Kits"
                  maxLength={60}
                  className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
                />
              </label>
              {error ? <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p> : null}
              {feedback ? <p className="rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">{feedback}</p> : null}
              <button type="submit" disabled={creating} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                <Plus className="size-4" />
                {creating ? "Creating..." : "Create category"}
              </button>
            </form>
          </div>

          <div className="rounded-3xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-border/70 px-6 py-5">
              <div>
                <p className="font-semibold text-foreground">All categories</p>
                <p className="mt-1 text-sm text-muted-foreground">{categories.length} categor{categories.length === 1 ? "y" : "ies"}</p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <FolderTree className="size-5" />
              </div>
            </div>

            {categories.length === 0 ? (
              <div className="p-8 text-sm text-muted-foreground">No categories yet. Create the first one.</div>
            ) : (
              <div className="divide-y divide-border">
                {categories.map((cat) => (
                  <div key={cat._id} className="flex items-center justify-between gap-4 px-6 py-4">
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{cat.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">slug: {cat.slug}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${cat.isActive ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-muted text-muted-foreground"}`}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </span>
                      <button
                        type="button"
                        disabled={actingId === cat._id}
                        onClick={() => void toggleStatus(cat)}
                        className="inline-flex h-9 items-center rounded-full border border-border px-4 text-xs font-semibold text-foreground hover:bg-secondary disabled:opacity-60"
                      >
                        {actingId === cat._id ? "Saving..." : cat.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardPageShell>
  );
}
