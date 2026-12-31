import { Suspense } from "react";
import { ProductDetailsView } from "./product-details-view";

type ProductDetailsPageProps = {
  params: Promise<{ id: string }>;
};

async function ProductDetailsContent({ params }: ProductDetailsPageProps) {
  const { id } = await params;
  return <ProductDetailsView id={id} />;
}

export default function ProductDetailsPage({ params }: ProductDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-14 text-sm text-muted-foreground sm:px-6 lg:px-8">
          Loading product details...
        </div>
      }
    >
      <ProductDetailsContent params={params} />
    </Suspense>
  );
}
