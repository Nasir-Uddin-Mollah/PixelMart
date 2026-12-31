"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, ArrowRight, LogOut, ShoppingCart } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import { CART_UPDATED_EVENT, type CartResponse } from "@/lib/orders";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/dashboard", label: "Dashboard" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = useCallback(async () => {
    if (!session) {
      setCartCount(0);
      return;
    }
    try {
      const res = await apiRequest<CartResponse>("/cart");
      if (res.ok && res.data) {
        setCartCount(res.data.totalItems);
      }
    } catch {
      // Cart badge is non-critical; ignore silent fetch failures
    }
  }, [session]);

  useEffect(() => {
    void refreshCartCount();

    const handler = () => {
      void refreshCartCount();
    };
    window.addEventListener(CART_UPDATED_EVENT, handler);
    return () => window.removeEventListener(CART_UPDATED_EVENT, handler);
  }, [refreshCartCount]);

  const cartBadge =
    cartCount > 0 ? (
      <span className="absolute -right-1.5 -top-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
        {cartCount > 99 ? "99+" : cartCount}
      </span>
    ) : null;

  const handleLogout = async () => {
    await authClient.signOut();
    setOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
            <span className="font-heading text-lg font-semibold">P</span>
          </div>
          <div className="leading-none">
            <p className="font-heading text-xl font-semibold tracking-tight text-foreground">
              PixelMart
            </p>
            <p className="mt-0.5 text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Digital marketplace
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                isActive(link.href)
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {session ? (
            <Link
              href="/cart"
              aria-label="Shopping cart"
              title="Shopping cart"
              className="relative inline-flex size-10 items-center justify-center rounded-full border border-border bg-background text-foreground transition-colors hover:bg-secondary"
            >
              <ShoppingCart className="size-4" />
              {cartBadge}
            </Link>
          ) : null}
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-secondary" />
          ) : session ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2.5 rounded-full border border-border/70 bg-card py-1 pr-3 pl-1 transition-colors hover:bg-secondary"
              >
                <span className="relative flex size-7 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-semibold text-primary">
                  {session.user.name?.charAt(0)?.toUpperCase() || "U"}
                  {session.user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.user.image}
                      alt={session.user.name || "Profile"}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : null}
                </span>
                <span className="hidden max-w-[140px] truncate text-sm font-medium text-foreground lg:block">
                  {session.user.name}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
              >
                <LogOut className="size-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
              >
                Log in
              </Link>
              <Button
                nativeButton={false}
                render={<Link href="/register" />}
                className="rounded-full px-5"
              >
                Create account
                <ArrowRight data-icon="inline-end" />
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {session ? (
            <Link
              href="/cart"
              aria-label="Shopping cart"
              className="relative inline-flex size-10 items-center justify-center rounded-xl border border-border bg-card text-foreground"
            >
              <ShoppingCart className="size-4" />
              {cartBadge}
            </Link>
          ) : null}
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-4 py-3 text-sm font-medium",
                  isActive(link.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground"
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-4">
              {session ? (
                <>
                  <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-secondary/60 px-3 py-2.5">
                    <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-full bg-background text-xs font-semibold text-primary">
                      {session.user.name?.charAt(0)?.toUpperCase() || "U"}
                      {session.user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={session.user.image}
                          alt={session.user.name || "Profile"}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      ) : null}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{session.user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="col-span-2 inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border px-4 text-sm font-medium text-foreground"
                  >
                    <LogOut className="size-4" />
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-full border border-border px-4 text-sm font-medium text-foreground"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground"
                  >
                    Create account
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
