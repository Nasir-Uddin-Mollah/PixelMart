"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Package,
  ShoppingBag,
  Store,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_BASE } from "@/lib/api";

type Role = "buyer" | "seller" | "admin";

type AuthMeResponse = {
  success: boolean;
  message: string;
  data?: {
    id: string;
    email: string;
    role: Role;
    accountStatus: string;
  };
};

type NavItem = {
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
};

const navByRole: Record<Role, NavItem[]> = {
  buyer: [
    { label: "Overview", description: "Your account summary and next steps.", icon: LayoutDashboard, href: "/dashboard" },
    { label: "My Orders", description: "Track purchases and payment status.", icon: ShoppingBag, href: "/dashboard/orders" },
    { label: "Downloads", description: "Access purchased digital files.", icon: Package, href: "/dashboard/downloads" },
    { label: "My Cart", description: "Review items and pay with Stripe.", icon: ShoppingBag, href: "/cart" },
    { label: "Profile", description: "Manage your account details.", icon: User, href: "/dashboard/profile" },
  ],
  seller: [
    { label: "Overview", description: "Store performance at a glance.", icon: LayoutDashboard, href: "/dashboard" },
    { label: "My Products", description: "Create and manage your listings.", icon: Package, href: "/dashboard/products" },
    { label: "Orders", description: "See orders for your products.", icon: ShoppingBag, href: "/dashboard/sales" },
    { label: "Earnings", description: "Track revenue and paid orders.", icon: Wallet, href: "/dashboard/earnings" },
    { label: "Profile", description: "Manage your account details.", icon: User, href: "/dashboard/profile" },
  ],
  admin: [
    { label: "Overview", description: "Platform health and key actions.", icon: LayoutDashboard, href: "/dashboard" },
    { label: "Users", description: "Manage roles and block or unblock accounts.", icon: Users, href: "/dashboard/users" },
    { label: "Seller Applications", description: "Review pending seller requests.", icon: Store, href: "/dashboard/seller-applications" },
    { label: "Categories", description: "Create and manage product categories.", icon: FolderTree, href: "/dashboard/categories" },
    { label: "Products", description: "Moderate marketplace listings.", icon: Package, href: "/dashboard/products" },
    { label: "Orders & Revenue", description: "Track platform orders and revenue.", icon: Wallet, href: "/dashboard/admin-orders" },
    { label: "Profile", description: "Manage your account details.", icon: User, href: "/dashboard/profile" },
  ],
};

const roleLabel: Record<Role, string> = {
  buyer: "Buyer",
  seller: "Seller",
  admin: "Admin",
};

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [backendUser, setBackendUser] = useState<AuthMeResponse["data"] | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [error, setError] = useState("");

  const apiBase = API_BASE;

  useEffect(() => {
    let cancelled = false;

    async function loadRole() {
      if (!session) return;

      setStatus("loading");
      setError("");

      try {
        const tokenRes = await fetch("/api/auth/token", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!tokenRes.ok) {
          const body = await tokenRes.json().catch(() => null);
          throw new Error(
            body?.message || "Could not get auth token. Please log in again."
          );
        }

        const tokenBody = (await tokenRes.json()) as { token?: string };
        const token = tokenBody.token;
        if (!token) throw new Error("Auth token was missing from the response.");

        const meRes = await fetch(`${apiBase}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        const meBody = (await meRes.json().catch(() => null)) as AuthMeResponse | null;
        if (!meRes.ok || !meBody?.success || !meBody.data) {
          throw new Error(meBody?.message || "Could not verify your account with the server.");
        }

        if (!cancelled) {
          setBackendUser(meBody.data);
          setStatus("ready");
        }
      } catch (err) {
        if (!cancelled) {
          setStatus("error");
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      }
    }

    if (!isPending && session) {
      void loadRole();
    }
    if (!isPending && !session) {
      setStatus("idle");
      setBackendUser(null);
    }

    return () => {
      cancelled = true;
    };
  }, [apiBase, isPending, session]);

  const role = (backendUser?.role || "buyer") as Role;
  const items = useMemo(() => navByRole[role], [role]);

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-10 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-[2rem] border border-border bg-background/90 p-8 text-sm text-muted-foreground shadow-sm">
          Checking your session...
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-10 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl rounded-[2rem] border border-border bg-background/90 p-8 shadow-sm sm:p-10">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Dashboard</p>
          <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">Please log in</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">
            Your dashboard is protected. Log in to access your buyer, seller, or admin workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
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
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-8 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/" className="text-sm font-medium text-primary hover:underline">
              ← Back to home
            </Link>
            <p className="mt-4 text-sm font-semibold tracking-[0.16em] text-primary uppercase">Dashboard</p>
            <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-foreground">
              {status === "ready" ? `${roleLabel[role]} workspace` : "Your workspace"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Signed in as <span className="font-medium text-foreground">{session.user.name}</span>
              {session.user.email ? <span className="text-muted-foreground"> ({session.user.email})</span> : null}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-full border border-border bg-background px-5 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <LogOut className="size-4" />
            Logout
          </button>
        </div>

        {status === "loading" ? (
          <div className="mt-8 rounded-[2rem] border border-border bg-background/90 p-8 text-sm text-muted-foreground shadow-sm">
            Verifying your account and role with the server...
          </div>
        ) : null}

        {status === "error" ? (
          <div className="mt-8 rounded-[2rem] border border-destructive/20 bg-background/90 p-8 shadow-sm">
            <p className="text-sm font-semibold text-destructive">Could not load dashboard access</p>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{error}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              Make sure the frontend is logged in and the PixelMart backend is running on{" "}
              <span className="font-medium text-foreground">{apiBase}</span>.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Try again
            </button>
          </div>
        ) : null}

        {status === "ready" && backendUser ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="rounded-[2rem] border border-border bg-background/90 p-5 shadow-sm">
              <div className="rounded-2xl bg-secondary/60 p-4">
                <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Role</p>
                <p className="mt-2 font-heading text-2xl font-semibold text-foreground">{roleLabel[role]}</p>
                <p className="mt-2 text-xs leading-6 text-muted-foreground">
                  Access is verified by the backend using your JWT.
                </p>
              </div>

              <nav className="mt-5 space-y-2" aria-label="Dashboard sections">
                {items.map((item, index) => {
                  const Icon = item.icon;
                  const itemClass = `flex items-start gap-3 rounded-2xl px-3 py-3 ${
                    index === 0
                      ? "bg-primary/8 text-foreground ring-1 ring-primary/15"
                      : "text-muted-foreground"
                  } ${item.href ? "transition-colors hover:bg-secondary/60 hover:text-foreground" : ""}`;
                  const content = (
                    <>
                      <Icon className={`mt-0.5 size-4 ${index === 0 ? "text-primary" : ""}`} />
                      <div>
                        <p className={`text-sm font-medium ${index === 0 ? "text-foreground" : ""}`}>
                          {item.label}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.description}</p>
                      </div>
                    </>
                  );

                  return item.href ? (
                    <Link key={item.label} href={item.href} className={itemClass}>
                      {content}
                    </Link>
                  ) : (
                    <div key={item.label} className={itemClass}>
                      {content}
                    </div>
                  );
                })}
              </nav>
            </aside>

            <section className="space-y-6">
              <div className="rounded-[2rem] border border-border bg-background/90 p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">Account verified</p>
                    <p className="mt-2 max-w-2xl text-sm leading-7 text-muted-foreground">
                      This dashboard is connected to your Better Auth session and verified by the PixelMart backend
                      (<code className="rounded bg-secondary px-1.5 py-0.5 text-xs text-foreground">/api/v1/auth/me</code>).
                      Role-based features will appear here as we build the next slices.
                    </p>
                  </div>
                  <div className="rounded-2xl border border-border bg-card px-4 py-3 text-sm">
                    <p className="text-muted-foreground">Status</p>
                    <p className="mt-1 font-medium capitalize text-foreground">{backendUser.accountStatus}</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-secondary/50 p-4">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Name</p>
                    <p className="mt-2 text-sm font-medium text-foreground">{session.user.name || "—"}</p>
                  </div>
                  <div className="rounded-2xl bg-secondary/50 p-4">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Email</p>
                    <p className="mt-2 break-all text-sm font-medium text-foreground">{backendUser.email}</p>
                  </div>
                  <div className="rounded-2xl bg-secondary/50 p-4">
                    <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">Role</p>
                    <p className="mt-2 text-sm font-medium text-foreground">{roleLabel[role]}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-[2rem] border border-border bg-background/90 p-6 shadow-sm sm:p-8">
                <p className="text-sm font-semibold text-foreground">Quick actions</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Jump straight into your orders, downloads, store management, and payments.
                </p>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {role === "buyer" ? (
                    <>
                      <ActionCard
                        title="My Orders"
                        description="View purchases, complete pending Stripe payments, and download paid files."
                        href="/dashboard/orders"
                      />
                      <ActionCard
                        title="My Downloads"
                        description="Open your library of purchased digital products."
                        href="/dashboard/downloads"
                      />
                      <ActionCard
                        title="Explore products"
                        description="Browse digital products and buy with Stripe Checkout."
                        href="/explore"
                      />
                      <ActionCard
                        title="Become a seller"
                        description="Apply for a seller account. Admin approval is required."
                        href="/become-seller"
                      />
                    </>
                  ) : null}

                  {role === "seller" ? (
                    <>
                      <ActionCard
                        title="Manage products"
                        description="Create, edit, and manage your product listings for the marketplace."
                        href="/dashboard/products"
                      />
                      <ActionCard
                        title="Store orders"
                        description="See orders placed for your products and their payment status."
                        href="/dashboard/sales"
                      />
                      <ActionCard
                        title="Earnings"
                        description="Track your paid revenue, items sold, and payment breakdown."
                        href="/dashboard/earnings"
                      />
                      <ActionCard
                        title="Browse live marketplace"
                        description="See how buyers discover products on the public Explore page."
                        href="/explore"
                      />
                    </>
                  ) : null}

                  {role === "admin" ? (
                    <>
                      <ActionCard
                        title="Manage users"
                        description="View all users, change roles, and block or unblock accounts."
                        href="/dashboard/users"
                      />
                      <ActionCard
                        title="Orders & revenue"
                        description="View all platform orders, payment statuses, and Stripe-verified revenue."
                        href="/dashboard/admin-orders"
                      />
                      <ActionCard
                        title="Review seller applications"
                        description="Approve or reject pending buyer applications to become sellers."
                        href="/dashboard/seller-applications"
                      />
                      <ActionCard
                        title="Manage categories"
                        description="Create and activate/deactivate product categories for the marketplace."
                        href="/dashboard/categories"
                      />
                      <ActionCard
                        title="Manage products"
                        description="View all marketplace products, toggle visibility, or remove listings."
                        href="/dashboard/products"
                      />
                    </>
                  ) : null}

                  <ActionCard
                    title="Profile settings"
                    description="Update your name and profile photo for your PixelMart account."
                    href="/dashboard/profile"
                  />
                </div>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function ActionCard({
  title,
  description,
  href,
}: {
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/25 hover:bg-secondary/30"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">{description}</p>
        </div>
        <ArrowRight className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
    </Link>
  );
}
