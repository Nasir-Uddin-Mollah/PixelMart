import { PageShell } from "@/components/layout/page-shell";

export default function ContactPage() {
  return (
    <PageShell
      eyebrow="Contact"
      title="We’re here to help"
      description="Questions about products, orders, or selling on PixelMart? Send us a message."
    >
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Contact information</h2>
          <div className="mt-5 space-y-4 text-sm text-muted-foreground">
            <p><span className="font-medium text-foreground">Email:</span> support@pixelmart.store</p>
            <p><span className="font-medium text-foreground">Location:</span> Dhaka, Bangladesh</p>
            <p><span className="font-medium text-foreground">Support hours:</span> Sat – Thu, 10:00 AM – 6:00 PM</p>
          </div>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground">Send a message</h2>
          <form className="mt-5 grid gap-4">
            <input className="h-11 rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" placeholder="Your name" />
            <input className="h-11 rounded-2xl border border-input bg-background px-4 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" placeholder="Email address" type="email" />
            <textarea className="min-h-32 rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10" placeholder="How can we help?" />
            <button type="button" className="inline-flex h-11 w-fit items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Send message
            </button>
          </form>
        </div>
      </div>
    </PageShell>
  );
}
