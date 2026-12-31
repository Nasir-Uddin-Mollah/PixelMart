"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

function formatOAuthError(code: string | null): string {
  if (!code) return "";
  if (code === "access_denied") {
    return "Google sign-in was cancelled. You can try again or log in with your email and password.";
  }
  if (code === "account_already_linked_to_different_user") {
    return "This email is linked to a different sign-in method. Please log in with your email and password.";
  }
  if (code.includes("provider") || code.includes("configuration")) {
    return "Google login is not configured correctly on the server yet. Please check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.";
  }
  return `Google sign-in could not be completed (${code}). Please try again or use your email and password.`;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");
  const oauthErrorParam = searchParams.get("error");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [oauthDismissed, setOauthDismissed] = useState(false);
  const [loading, setLoading] = useState(false);

  const error = formError || (!oauthDismissed ? formatOAuthError(oauthErrorParam) : "");

  const setError = (message: string) => {
    setFormError(message);
    if (!message) setOauthDismissed(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await authClient.signIn.email({
      email,
      password,
      callbackURL: "/dashboard",
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Invalid email or password.");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="grid w-full overflow-hidden rounded-[2rem] border border-border bg-background shadow-[0_20px_80px_rgba(63,45,24,0.08)] lg:grid-cols-[1fr_1fr]">
      <div className="p-8 sm:p-10">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Welcome back</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Log in to PixelMart</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Access your dashboard, purchases, and saved products.
        </p>

        {registered ? (
          <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">
            Account created successfully. Please log in.
          </p>
        ) : null}

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>

          {error ? (
            <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
          <GoogleSignInButton onError={setError} />
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          New to PixelMart?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <div className="hidden bg-[linear-gradient(135deg,#efe4d2_0%,#f8f4ee_45%,#dfe9e3_100%)] p-10 lg:flex lg:flex-col lg:justify-end dark:bg-[linear-gradient(135deg,#2a2520_0%,#201f1d_45%,#1d2522_100%)]">
        <p className="max-w-sm font-heading text-3xl font-semibold leading-tight text-foreground">
          Discover quality digital products from creators you can trust.
        </p>
        <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
          Secure checkout, instant downloads, and a dashboard that keeps everything in one place.
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="w-full max-w-6xl rounded-[2rem] border border-border bg-background p-10 text-sm text-muted-foreground">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
