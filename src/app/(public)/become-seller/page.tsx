import { PageShell } from "@/components/layout/page-shell";

export default function BecomeSellerPage() {
  return (
    <PageShell
      eyebrow="Become a Seller"
      title="Turn your digital work into income"
      description="Apply to sell templates, UI kits, source code, and creative assets on PixelMart."
    >
      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <p className="text-sm leading-7 text-muted-foreground">
          The seller application form and backend endpoint will be connected in the next steps. After admin approval, your buyer account will become a seller account.
        </p>
      </div>
    </PageShell>
  );
}
