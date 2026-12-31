import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function ProductDetailsContent({ params }: ProductDetailsPageProps) {
  const { id } = await params;

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <p className="text-sm text-muted-foreground">
        Product ID: <span className="font-medium text-foreground">{id}</span>
      </p>
    </div>
  );
}

export default function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  return (
    <PageShell
      eyebrow="Product Details"
      title="Product details"
      description="Full product information, reviews, and purchase actions will be connected when the products API is ready."
    >
      <Suspense
        fallback={
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm text-muted-foreground">Loading product...</p>
          </div>
        }
      >
        <ProductDetailsContent params={params} />
      </Suspense>
    </PageShell>
  );
}
