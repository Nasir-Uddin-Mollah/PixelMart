"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, XCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export type SellerApplication = {
  _id: string;
  userId: string;
  storeName: string;
  storeDescription: string;
  phone: string;
  status: "pending" | "approved" | "rejected";
  reviewNote: string;
  createdAt: string;
  updatedAt: string;
};

type MyApplicationResponse = {
  role: "buyer" | "seller" | "admin";
  application: SellerApplication | null;
};

const inputClass =
  "mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10";

export function SellerApplicationPanel() {
  const { data: session, isPending } = authClient.useSession();
  const [data, setData] = useState<MyApplicationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadApplication() {
      if (!session) {
        setData(null);
        setLoadError("");
        return;
      }

      setLoading(true);
      setLoadError("");

      try {
        const res = await apiRequest<MyApplicationResponse>("/sellers/my-application");
        if (cancelled) return;

        if (!res.ok || !res.data) {
          setLoadError(res.message || "Could not load your seller application.");
          return;
        }

        setData(res.data);
        const app = res.data.application;
        if (app) {
          setStoreName(app.storeName || "");
          setStoreDescription(app.storeDescription || "");
          setPhone(app.phone || "");
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadApplication();

    return () => {
      cancelled = true;
    };
  }, [session, reloadKey]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError("");

    if (storeName.trim().length < 2) {
      setSubmitError("Store name must be at least 2 characters.");
      return;
    }
    if (storeDescription.trim().length < 10) {
      setSubmitError("Store description must be at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<SellerApplication>("/sellers/apply", {
        method: "POST",
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          phone: phone.trim(),
        }),
      });

      if (!res.ok || !res.data) {
        setSubmitError(res.message || "Could not submit application. Please try again.");
        return;
      }

      setData((prev) => ({
        role: prev?.role || "buyer",
        application: res.data,
      }));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isPending || (session && loading && !data)) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground shadow-sm">
        Loading seller application status...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-sm">
        <p className="text-sm font-semibold text-foreground">Log in to apply</p>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          You need a buyer account to submit a seller application. New accounts start as buyers by default.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Log in
            <ArrowRight className="ml-2 size-4" />
          </Link>
          <Link
            href="/register"
            className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Create account
          </Link>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-destructive/20 bg-card p-8 shadow-sm">
        <p className="text-sm font-semibold text-destructive">Could not load application</p>
        <p className="mt-2 text-sm text-muted-foreground">{loadError}</p>
        <button
          type="button"
          onClick={() => setReloadKey((v) => v + 1)}
          className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Try again
        </button>
      </div>
    );
  }

  if (data?.role === "seller" || data?.application?.status === "approved") {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-primary" />
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              You are already a seller!
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Your seller access is active. Open your dashboard to manage your store and products.
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Go to seller dashboard
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (data?.role === "admin") {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-primary" />
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              Signed in as Admin
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              Admin accounts manage seller applications instead of applying. Review pending requests below.
            </p>
            <Link
              href="/dashboard/seller-applications"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Review seller applications
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const application = data?.application;

  if (application?.status === "pending") {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-8 shadow-sm">
        <div className="flex items-start gap-4">
          <Clock className="mt-0.5 size-6 shrink-0 text-primary" />
          <div className="w-full">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Pending review</p>
            <h2 className="mt-2 font-heading text-2xl font-semibold text-foreground">
              Your application is under review
            </h2>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              An admin will review your store details. Once approved, your account will automatically become a seller.
            </p>

            <div className="mt-6 space-y-3 rounded-2xl bg-secondary/50 p-5 text-sm">
              <div>
                <span className="text-muted-foreground">Store name: </span>
                <span className="font-medium text-foreground">{application.storeName}</span>
              </div>
              {application.phone ? (
                <div>
                  <span className="text-muted-foreground">Phone: </span>
                  <span className="font-medium text-foreground">{application.phone}</span>
                </div>
              ) : null}
              <div>
                <p className="text-muted-foreground">Store description</p>
                <p className="mt-1 leading-7 text-foreground">{application.storeDescription}</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Submitted: {new Date(application.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      {application?.status === "rejected" ? (
        <div className="mb-6 rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
          <div className="flex items-start gap-3">
            <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-semibold text-foreground">Your previous application was rejected</p>
              {application.reviewNote ? (
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Admin note: {application.reviewNote}
                </p>
              ) : null}
              <p className="mt-1 text-sm text-muted-foreground">
                You can update your store details below and apply again.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <h2 className="font-heading text-2xl font-semibold text-foreground">
        {application?.status === "rejected" ? "Re-apply as a seller" : "Seller application form"}
      </h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        Tell us about your store. Admin approval is required before you can sell products on PixelMart.
      </p>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="text-sm font-medium text-foreground">
            Store name <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            required
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            placeholder="e.g. PixelCraft Studio"
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">Phone number (optional)</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1XXXXXXXXX"
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-foreground">
            Store description <span className="text-destructive">*</span>
          </label>
          <textarea
            required
            rows={4}
            value={storeDescription}
            onChange={(e) => setStoreDescription(e.target.value)}
            placeholder="Describe the digital products you plan to sell and your experience..."
            className={`${inputClass} min-h-28 resize-y`}
          />
          <p className="mt-2 text-xs text-muted-foreground">At least 10 characters.</p>
        </div>

        {submitError ? (
          <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {submitError}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60 sm:w-auto"
        >
          {submitting
            ? "Submitting..."
            : application?.status === "rejected"
              ? "Submit application again"
              : "Submit seller application"}
        </button>
      </form>
    </div>
  );
}
