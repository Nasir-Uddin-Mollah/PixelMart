"use client";

import { useCallback, useEffect, useState } from "react";
import { Star } from "lucide-react";
import { API_BASE, apiRequest, getAuthToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

type Review = {
  id: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

type ReviewsPayload = {
  summary: { ratingAvg: number; ratingCount: number };
  reviews: Review[];
};

type EligibilityPayload = {
  hasPurchased: boolean;
  canReview: boolean;
  isOwner: boolean;
  myReview: { id: string; rating: number; comment: string } | null;
};

function Stars({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const cls = size === "md" ? "size-5" : "size-4";
  return (
    <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${cls} ${n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35"}`} />
      ))}
    </div>
  );
}

export function ProductReviews({ productId }: { productId: string }) {
  const { data: session } = authClient.useSession();
  const [data, setData] = useState<ReviewsPayload | null>(null);
  const [eligibility, setEligibility] = useState<EligibilityPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/reviews/product/${productId}`, { cache: "no-store" });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body?.success) throw new Error(body?.message || "Could not load reviews.");
      setData(body.data as ReviewsPayload);

      if (session) {
        try {
          const mine = await apiRequest<EligibilityPayload>(`/reviews/product/${productId}/mine`);
          if (mine.ok && mine.data) {
            setEligibility(mine.data);
            if (mine.data.myReview) {
              setRating(mine.data.myReview.rating);
              setComment(mine.data.myReview.comment || "");
            }
          }
        } catch {
          // ignore eligibility errors (e.g. not logged in)
        }
      } else {
        setEligibility(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load reviews.");
    } finally {
      setLoading(false);
    }
  }, [productId, session]);

  useEffect(() => { void load(); }, [load]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setFeedback("");
    try {
      // ensure token is available before posting
      await getAuthToken();
      const res = await apiRequest<{ review: Review; summary: ReviewsPayload["summary"] }>(`/reviews/product/${productId}`, {
        method: "PUT",
        body: JSON.stringify({ rating, comment }),
      });
      if (!res.ok || !res.data) throw new Error(res.message || "Could not save review.");
      setFeedback("Your review was saved.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save review.");
    } finally {
      setSaving(false);
    }
  };

  const summary = data?.summary || { ratingAvg: 0, ratingCount: 0 };
  const reviews = data?.reviews || [];

  return (
    <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-heading text-2xl font-semibold text-foreground">Ratings &amp; reviews</h2>
          <p className="mt-2 text-sm text-muted-foreground">Only buyers who purchased this product can leave a review.</p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-secondary/50 px-4 py-3">
          <div className="text-3xl font-semibold text-foreground">{summary.ratingCount ? summary.ratingAvg.toFixed(1) : "?"}</div>
          <div>
            <Stars value={summary.ratingAvg} size="md" />
            <p className="mt-1 text-xs text-muted-foreground">{summary.ratingCount} review{summary.ratingCount === 1 ? "" : "s"}</p>
          </div>
        </div>
      </div>

      {error ? <p className="mt-5 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p> : null}
      {feedback ? <p className="mt-5 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">{feedback}</p> : null}

      {session && eligibility?.canReview ? (
        <form onSubmit={submit} className="mt-6 rounded-2xl border border-border bg-background p-5">
          <p className="text-sm font-semibold text-foreground">{eligibility.myReview ? "Update your review" : "Write a review"}</p>
          <div className="mt-4 flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => setRating(n)} className="rounded-md p-1 hover:bg-secondary" aria-label={`Rate ${n} star${n === 1 ? "" : "s"}`}>
                <Star className={`size-6 ${n <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/35"}`} />
              </button>
            ))}
            <span className="ml-2 text-sm text-muted-foreground">{rating}/5</span>
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">Comment (optional)</span>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} rows={4} placeholder="How was this product?" className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" />
          </label>
          <button type="submit" disabled={saving} className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            {saving ? "Saving..." : eligibility.myReview ? "Update review" : "Submit review"}
          </button>
        </form>
      ) : session && eligibility && !eligibility.canReview ? (
        <p className="mt-6 rounded-2xl bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
          {eligibility.isOwner ? "You can't review your own product." : "Buy this product to leave a review."}
        </p>
      ) : !session ? (
        <p className="mt-6 rounded-2xl bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">Log in and purchase this product to leave a review.</p>
      ) : null}

      <div className="mt-6 space-y-4">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="text-sm text-muted-foreground">No reviews yet. Be the first buyer to review it.</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border-t border-border/70 pt-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-foreground">{review.buyerName}</p>
                  <div className="mt-1"><Stars value={review.rating} /></div>
                </div>
                <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
              </div>
              {review.comment ? <p className="mt-3 text-sm leading-7 text-muted-foreground whitespace-pre-line">{review.comment}</p> : null}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
