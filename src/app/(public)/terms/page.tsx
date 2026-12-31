import { PageShell } from "@/components/layout/page-shell";

export default function TermsPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms & Conditions"
      description="The rules for using PixelMart as a buyer, seller, or visitor."
    >
      <div className="prose prose-sm max-w-none rounded-3xl border border-border bg-card p-6 text-muted-foreground">
        <p>By using PixelMart, you agree to use the platform lawfully and to provide accurate account information.</p>
        <p className="mt-4">Digital products are licensed according to the product listing. Buyers may not redistribute purchased files unless the product license explicitly allows it.</p>
        <p className="mt-4">Sellers are responsible for the originality and quality of the products they upload. PixelMart may review, approve, reject, or remove products that violate platform rules.</p>
      </div>
    </PageShell>
  );
}
