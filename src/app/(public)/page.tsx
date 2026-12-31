import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Download,
  Lock,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { HeroSearch } from "@/components/home/hero-search";

const categories = [
  { name: "UI Kits", count: "120+ assets", icon: Palette },
  { name: "Website Templates", count: "85+ assets", icon: LayoutIcon },
  { name: "Source Code", count: "60+ assets", icon: CodeIcon },
  { name: "Graphics", count: "150+ assets", icon: Sparkles },
  { name: "Illustrations", count: "95+ assets", icon: PenIcon },
  { name: "E-Books", count: "40+ assets", icon: BookIcon },
];

function LayoutIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 9h18M9 9v11" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
function CodeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="m8 9-3 3 3 3M16 9l3 3-3 3M13 7l-2 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function PenIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function BookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12v16H7a2.5 2.5 0 0 0-2.5 2.5v-16Z" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4.5 18.5A2.5 2.5 0 0 1 7 16h12" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

const featuredProducts = [
  {
    title: "SaaS Dashboard UI Kit",
    category: "UI Kits",
    price: "$29",
    oldPrice: "$49",
    rating: "4.9",
    sales: "1.2k sales",
    tone: "from-[#f0dcc8] to-[#f7efe4] dark:from-[#3a2f24] dark:to-[#2a2520]",
  },
  {
    title: "Portfolio Website Template",
    category: "Website Templates",
    price: "$19",
    oldPrice: "$35",
    rating: "4.8",
    sales: "860 sales",
    tone: "from-[#dce8e2] to-[#f2f6f2] dark:from-[#24302b] dark:to-[#202624]",
  },
  {
    title: "E-commerce Icon Pack",
    category: "Graphics",
    price: "$15",
    oldPrice: "$24",
    rating: "4.9",
    sales: "2.1k sales",
    tone: "from-[#ece2d5] to-[#faf6f0] dark:from-[#332d24] dark:to-[#272320]",
  },
  {
    title: "Next.js Starter Boilerplate",
    category: "Source Code",
    price: "$39",
    oldPrice: "$59",
    rating: "4.7",
    sales: "540 sales",
    tone: "from-[#e3e7ea] to-[#f5f6f7] dark:from-[#252a2e] dark:to-[#1f2326]",
  },
];

const steps = [
  {
    title: "Discover quality assets",
    description:
      "Browse curated digital products by category, price, rating, and creator.",
    icon: Sparkles,
  },
  {
    title: "Purchase securely",
    description:
      "Checkout with confidence using secure payment and transparent pricing.",
    icon: ShieldCheck,
  },
  {
    title: "Download instantly",
    description:
      "Access your files right away from your dashboard whenever you need them.",
    icon: Download,
  },
];

const creators = [
  { name: "Ariana Studio", role: "UI/UX Designer", products: "24 products" },
  { name: "DevCraft", role: "Full-stack Developer", products: "18 products" },
  { name: "PixelForge", role: "Brand Illustrator", products: "31 products" },
  { name: "TemplateLab", role: "Web Designer", products: "15 products" },
];

const reviews = [
  {
    name: "Rafi Ahmed",
    role: "Frontend Developer",
    quote:
      "The UI kits saved me days of work. Clean files, great quality, and the download process was instant.",
  },
  {
    name: "Nusrat Jahan",
    role: "Startup Founder",
    quote:
      "PixelMart made it easy to find a polished template for our landing page. The purchase flow felt trustworthy.",
  },
  {
    name: "Tanvir Hasan",
    role: "Product Designer",
    quote:
      "I love the curation. Instead of endless noise, I found exactly the kind of assets I actually wanted to use.",
  },
];

const reasons = [
  {
    title: "Curated quality",
    description: "Every product is reviewed before it goes live on the marketplace.",
    icon: BadgeCheck,
  },
  {
    title: "Secure checkout",
    description: "Payments are handled safely with clear order and transaction records.",
    icon: Lock,
  },
  {
    title: "Instant access",
    description: "Get your files immediately after purchase from your personal dashboard.",
    icon: Rocket,
  },
  {
    title: "Fair for creators",
    description: "Creators get a transparent platform to sell and grow their digital business.",
    icon: Wallet,
  },
];

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      <section className="relative border-b border-border/70 bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,145,84,0.18),transparent_35%),radial-gradient(circle_at_left,rgba(91,140,120,0.12),transparent_30%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-4 py-1.5 text-xs font-semibold tracking-[0.16em] text-primary uppercase">
              <span className="size-1.5 rounded-full bg-primary" />
              Built for creators & makers
            </p>
            <h1 className="mt-6 max-w-3xl font-heading text-5xl leading-[1.05] font-semibold tracking-tight text-foreground sm:text-6xl">
              Premium digital assets for your next big idea.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              PixelMart is a curated marketplace for UI kits, templates, source
              code, graphics, and creative resources — made by independent
              creators, ready for your next project.
            </p>
            <HeroSearch />
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><BadgeCheck className="size-4 text-primary" />Curated products</span>
              <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Secure payments</span>
              <span className="flex items-center gap-2"><Download className="size-4 text-primary" />Instant downloads</span>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-border bg-background/80 p-4 shadow-[0_20px_80px_rgba(63,45,24,0.08)] backdrop-blur dark:bg-card/80 dark:shadow-[0_20px_80px_rgba(0,0,0,0.28)]">
              <div className="rounded-[1.5rem] bg-[linear-gradient(135deg,#efe4d2_0%,#f8f4ee_45%,#e8efe9_100%)] p-6 sm:p-8 dark:bg-[linear-gradient(135deg,#2b2722_0%,#211f1c_45%,#1f2623_100%)]">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Featured collection</p>
                    <p className="mt-2 font-heading text-2xl font-semibold text-foreground">Design smarter, ship faster</p>
                  </div>
                  <div className="rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-primary shadow-sm dark:bg-background/70">
                    500+ assets
                  </div>
                </div>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {featuredProducts.slice(0, 2).map((product) => (
                    <div key={product.title} className="rounded-3xl border border-white/70 bg-background/80 p-4 shadow-sm dark:border-white/10 dark:bg-background/40">
                      <div className={`aspect-[4/3] rounded-2xl bg-gradient-to-br ${product.tone}`} />
                      <p className="mt-4 text-xs font-medium tracking-wide text-primary uppercase">{product.category}</p>
                      <p className="mt-1 text-sm font-semibold text-foreground">{product.title}</p>
                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="font-semibold text-foreground">{product.price}</span>
                        <span className="flex items-center gap-1 text-muted-foreground"><Star className="size-3.5 fill-primary text-primary" />{product.rating}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Browse by category</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Find the right asset for your project</h2>
          </div>
          <Link href="/explore" className="inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary">
            View all categories <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.name} href={`/explore?category=${encodeURIComponent(category.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}`} className="group rounded-3xl border border-border bg-card p-6 shadow-sm hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Icon className="size-5" />
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-foreground">{category.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{category.count}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border/70 bg-[#faf8f3] dark:bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Trending now</p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Popular picks from the marketplace</h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">Hand-picked digital products loved by designers, developers, and creators.</p>
            </div>
            <Link href="/explore" className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground hover:border-primary/30">
              Explore all <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <div key={product.title} className="group rounded-3xl border border-border bg-background p-4 shadow-sm hover:shadow-md">
                <div className={`aspect-[4/3] rounded-2xl bg-gradient-to-br ${product.tone} p-4`}>
                  <span className="inline-flex rounded-full bg-background/85 px-3 py-1 text-[11px] font-semibold text-foreground shadow-sm">{product.category}</span>
                </div>
                <div className="pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">{product.sales}</p>
                    <p className="flex items-center gap-1 text-xs font-medium text-foreground"><Star className="size-3.5 fill-primary text-primary" />{product.rating}</p>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-foreground">{product.title}</h3>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-foreground">{product.price}</span>
                      <span className="text-sm text-muted-foreground line-through">{product.oldPrice}</span>
                    </div>
                    <Link href="/explore" className="text-sm font-medium text-primary hover:underline">View</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">How it works</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">From discovery to download in minutes</h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="rounded-3xl border border-border bg-card p-7">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="font-heading text-4xl font-semibold text-border">0{index + 1}</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold text-foreground">{step.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border/70 bg-foreground text-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-semibold tracking-[0.16em] text-[#e7b57a] uppercase">Featured creators</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-4xl">Meet the people behind the products</h2>
            <p className="mt-5 max-w-lg text-sm leading-7 text-background/72">
              PixelMart gives independent creators a place to share their best work and build a sustainable digital business.
            </p>
            <Link href="/become-seller" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#e7b57a] px-6 py-3 text-sm font-medium text-[#2b2118] hover:bg-[#efc28e]">
              Become a seller <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {creators.map((creator) => (
              <div key={creator.name} className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e7b57a]/20 font-heading text-lg font-semibold text-[#f1c996]">
                    {creator.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                  </div>
                  <div>
                    <p className="font-semibold text-background">{creator.name}</p>
                    <p className="text-sm text-background/65">{creator.role}</p>
                  </div>
                </div>
                <p className="mt-6 text-sm text-background/72">{creator.products}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Customer reviews</p>
          <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Trusted by builders and creators</h2>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {reviews.map((review) => (
            <div key={review.name} className="rounded-3xl border border-border bg-card p-7">
              <div className="flex gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-current" />
                ))}
              </div>
              <p className="mt-5 text-sm leading-7 text-muted-foreground">“{review.quote}”</p>
              <div className="mt-8 border-t border-border pt-5">
                <p className="font-semibold text-foreground">{review.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{review.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-[#faf8f3] dark:bg-card/30">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">Why PixelMart</p>
              <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">A marketplace built with care</h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">Simple for buyers, fair for sellers, and focused on quality digital products.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {reasons.map((reason) => {
                const Icon = reason.icon;
                return (
                  <div key={reason.title} className="rounded-3xl border border-border bg-background p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-5 font-semibold text-foreground">{reason.title}</h3>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{reason.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-8 py-12 text-primary-foreground sm:px-12 sm:py-16">
          <div className="absolute -top-24 -right-20 h-64 w-64 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-black/10" />
          <div className="relative max-w-2xl">
            <p className="text-sm font-semibold tracking-[0.16em] text-primary-foreground/75 uppercase">Ready to start?</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight sm:text-5xl">Build faster with assets you can trust.</h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-primary-foreground/82">
              Explore the marketplace or join as a creator and turn your digital work into a real product.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/explore" className="inline-flex h-12 items-center justify-center rounded-full bg-background px-7 text-sm font-medium text-foreground hover:bg-background/92">
                Explore products
              </Link>
              <Link href="/become-seller" className="inline-flex h-12 items-center justify-center rounded-full border border-primary-foreground/25 px-7 text-sm font-medium text-primary-foreground hover:bg-primary-foreground/10">
                Become a seller
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
