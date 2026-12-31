"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || password.length < 6) {
      setError("Password must be at least 6 characters and include one uppercase and one lowercase letter.");
      return;
    }

    setLoading(true);

    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      image: image || undefined,
      callbackURL: "/login",
    });

    setLoading(false);

    if (error) {
      setError(error.message || "Could not create account. Please try again.");
      return;
    }

    router.push("/login?registered=1");
  };

  return (
    <div className="grid w-full overflow-hidden rounded-[2rem] border border-border bg-background shadow-[0_20px_80px_rgba(63,45,24,0.08)] lg:grid-cols-[1fr_1fr]">
      <div className="p-8 sm:p-10">
        <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Create account</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Join PixelMart</h1>
        <p className="mt-4 text-sm leading-7 text-muted-foreground">
          Create a buyer account to discover, purchase, and download digital products.
        </p>

        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-foreground">Full name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-11 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>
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
            <label className="mb-2 block text-sm font-medium text-foreground">Profile photo URL</label>
            <input
              type="url"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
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
              placeholder="At least 6 chars, upper & lower case"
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
            {loading ? "Creating account..." : "Create account"}
          </button>
          <button
            type="button"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" })}
            className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-background px-6 text-sm font-medium text-foreground hover:bg-secondary"
          >
            Continue with Google
          </button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Log in
          </Link>
        </p>
      </div>

      <div className="hidden bg-[linear-gradient(135deg,#dfe9e3_0%,#f8f4ee_45%,#efe4d2_100%)] p-10 lg:flex lg:flex-col lg:justify-end dark:bg-[linear-gradient(135deg,#1d2522_0%,#201f1d_45%,#2a2520_100%)]">
        <p className="max-w-sm font-heading text-3xl font-semibold leading-tight text-foreground">
          Start as a buyer. Grow into a seller when you’re ready.
        </p>
        <p className="mt-4 max-w-sm text-sm leading-7 text-muted-foreground">
          New accounts start as buyers by default. You can apply to become a seller from your dashboard later.
        </p>
      </div>
    </div>
  );
}
