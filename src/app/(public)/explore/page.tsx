import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";

type ExplorePageProps = {
  searchParams: Promise<{ search?: string; category?: string }>;
};

async function ExploreContent({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const search = params.search?.trim();
  const category = params.category?.trim();

  return (
    <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
      <p className="text-sm font-medium text-foreground">Search ready</p>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        {search
          ? `Showing results for: “${search}”. Product listing, filters, sorting, and pagination will be connected in the next steps.`
          : "Product listing, filters, sorting, and pagination will be connected in the next steps."}
      </p>
      {category ? (
        <p className="mt-3 inline-flex rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground">
          Category: {category}
        </p>
      ) : null}
    </div>
  );
}

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <PageShell
      eyebrow="Explore"
      title="Find digital products made for real projects"
      description="Browse templates, UI kits, source code, graphics, and more from independent creators."
    >
      <Suspense
        fallback={
          <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
            <p className="text-sm text-muted-foreground">Loading products...</p>
          </div>
        }
      >
        <ExploreContent searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
