import Link from "next/link";
import { Mail, MapPin } from "lucide-react";

function SocialIcon({ label }: { label: string }) {
  return (
    <span className="text-xs font-semibold tracking-wide">{label}</span>
  );
}

const productLinks = [
  { href: "/explore", label: "Explore Products" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/about", label: "About PixelMart" },
];

const companyLinks = [
  { href: "/contact", label: "Contact" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-[#f6f1e8] dark:bg-card/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_0.7fr_0.7fr_0.9fr] lg:px-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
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
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            A curated marketplace where creators sell premium digital assets and
            buyers get instant, secure downloads for their next project.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://github.com/Nasir-Uddin-Mollah"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
            >
              <SocialIcon label="GH" />
            </a>
            <a
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
            >
              <SocialIcon label="IN" />
            </a>
            <a
              href="https://www.facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
            >
              <SocialIcon label="FB" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">Marketplace</p>
          <ul className="mt-4 space-y-3">
            {productLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">Company</p>
          <ul className="mt-4 space-y-3">
            {companyLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-foreground">Get in touch</p>
          <ul className="mt-4 space-y-4">
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <Mail className="mt-0.5 size-4 text-primary" />
              <span>support@pixelmart.store</span>
            </li>
            <li className="flex items-start gap-3 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 text-primary" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
          <p className="mt-6 rounded-2xl border border-border bg-background/70 p-4 text-sm leading-6 text-muted-foreground">
            Built for creators. Trusted by buyers. Secure payments and instant
            downloads.
          </p>
        </div>
      </div>

      <div className="border-t border-border/80">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-3 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© 2026 PixelMart. All rights reserved.</p>
          <p>Made for independent creators and modern teams.</p>
        </div>
      </div>
    </footer>
  );
}
