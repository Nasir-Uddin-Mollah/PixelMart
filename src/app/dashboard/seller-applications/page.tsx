"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, ShieldAlert, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { SellerApplication } from "@/app/(public)/become-seller/seller-application-panel";

type ApplicationWithApplicant = SellerApplication & {
  applicant: { name: string; email: string } | null;
};

type Filter = "all" | "pending" | "approved" | "rejected";

export default function AdminSellerApplicationsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [applications, setApplications] = useState<ApplicationWithApplicant[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [actingId, setActingId] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!session) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const res = await apiRequest<ApplicationWithApplicant[]>("/sellers/applications");
        if (cancelled) return;

        if (!res.ok || !res.data) {
          setError(res.message || "Could not load seller applications.");
          setStatusCode(res.status);
          return;
        }

        setApplications(res.data);
        setStatusCode(200);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
          setStatusCode(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (!isPending) {
      void load();
    }

    return () => {
      cancelled = true;
    };
  }, [session, isPending, reloadKey]);

  const handleReview = async (id: string, status: "approved" | "rejected") => {
    setActingId(id);
    setFeedback("");
    setError("");

    try {
      const res = await apiRequest<SellerApplication>(
        `/sellers/applications/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status,
            reviewNote: notes[id]?.trim() || "",
          }),
        }
      );

      if (!res.ok || !res.data) {
        setError(res.message || "Could not update application.");
        return;
      }

      setApplications((prev) =>
        prev.map((app) => (app._id === id ? { ...app, ...res.data } : app))
      );
      setNotes((prev) => ({ ...prev, [id]: "" }));
      setFeedback(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActingId(null);
    }
  };

  const counts: Record<Filter, number> = {
    all: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    approved: applications.filter((a) => a.status === "approved").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const visible =
    filter === "all" ? applications : applications.filter((a) => a.status === filter);

  const statusBadge = (status: string) => {
    if (status === "approved") {
      return "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    }
    if (status === "rejected") {
      return "bg-destructive/10 text-destructive";
    }
    return "bg-amber-500/15 text-amber-700 dark:text-amber-400";
  };

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-8 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-6">
          <div>
            <Link href="/dashboard" className="text-sm font-medium text-primary hover:underline">
              ← Back to dashboard
            </Link>
            <p className="mt-4 text-sm font-semibold tracking-[0.16em] text-primary uppercase">Admin</p>
            <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Seller applications
            </h1>
          </div>
          <ThemeToggle />
        </div>

        {isPending || loading ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">
            Loading seller applications...
          </div>
        ) : !session ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8">
            <p className="text-sm font-semibold text-foreground">Please log in</p>
            <p className="mt-2 text-sm text-muted-foreground">
              You must be logged in as an admin to review seller applications.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Log in
            </Link>
          </div>
        ) : statusCode === 403 ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 size-6 shrink-0 text-destructive" />
              <div>
                <p className="font-heading text-2xl font-semibold text-foreground">Admin access required</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {error || "Only admins can view and review seller applications."} The backend protected this data.
                </p>
              </div>
            </div>
          </div>
        ) : error && applications.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-destructive/20 bg-card p-8">
            <p className="text-sm font-semibold text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((v) => v + 1)}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap gap-2">
              {(["all", "pending", "approved", "rejected"] as Filter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition-colors ${
                    filter === tab
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab} ({counts[tab]})
                </button>
              ))}
            </div>

            {feedback ? (
              <p className="mt-5 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">
                {feedback}
              </p>
            ) : null}

            {error && applications.length > 0 ? (
              <p className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <div className="mt-6 space-y-4">
              {visible.length === 0 ? (
                <div className="rounded-3xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                  No {filter === "all" ? "" : filter} applications found.
                </div>
              ) : (
                visible.map((app) => {
                  const isActing = actingId === app._id;
                  return (
                    <div
                      key={app._id}
                      className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-7"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <div className="flex flex-wrap items-center gap-3">
                            <h2 className="font-heading text-xl font-semibold text-foreground">
                              {app.storeName}
                            </h2>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusBadge(app.status)}`}
                            >
                              {app.status === "pending" ? (
                                <Clock className="size-3" />
                              ) : app.status === "approved" ? (
                                <CheckCircle2 className="size-3" />
                              ) : (
                                <XCircle className="size-3" />
                              )}
                              {app.status}
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-muted-foreground">
                            Applicant:{" "}
                            <span className="font-medium text-foreground">
                              {app.applicant?.name || "Unknown user"}
                            </span>{" "}
                            ({app.applicant?.email || app.userId})
                          </p>
                          {app.phone ? (
                            <p className="mt-1 text-sm text-muted-foreground">Phone: {app.phone}</p>
                          ) : null}
                          <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground">
                            {app.storeDescription}
                          </p>
                          <p className="mt-2 text-xs text-muted-foreground">
                            Submitted: {new Date(app.createdAt).toLocaleString()}
                          </p>
                          {app.reviewNote ? (
                            <p className="mt-3 rounded-xl bg-secondary/60 px-3 py-2 text-xs leading-6 text-foreground">
                              Review note: {app.reviewNote}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {app.status === "pending" ? (
                        <div className="mt-5 space-y-3 border-t border-border/70 pt-5">
                          <input
                            type="text"
                            value={notes[app._id] || ""}
                            onChange={(e) =>
                              setNotes((prev) => ({ ...prev, [app._id]: e.target.value }))
                            }
                            placeholder="Optional note to applicant (e.g. reason for rejection)"
                            className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
                          />
                          <div className="flex flex-wrap gap-3">
                            <button
                              type="button"
                              disabled={isActing}
                              onClick={() => handleReview(app._id, "approved")}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                            >
                              <CheckCircle2 className="size-4" />
                              {isActing ? "Saving..." : "Approve & make seller"}
                            </button>
                            <button
                              type="button"
                              disabled={isActing}
                              onClick={() => handleReview(app._id, "rejected")}
                              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-destructive/30 px-5 text-sm font-medium text-destructive hover:bg-destructive/5 disabled:opacity-60"
                            >
                              <XCircle className="size-4" />
                              Reject
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
