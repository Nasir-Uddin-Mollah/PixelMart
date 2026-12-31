import { Suspense } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { ExploreProducts } from "./explore-products";

export default function ExplorePage() {
  return (
    <PageShell
      eyebrow="Explore"
      title="Find digital products made for real projects"
      description="Browse templates, UI kits, source code, graphics, and more from independent creators."
    >
      <Suspense
        fallback={
          <div className="rounded-3xl border border-border bg-card p-6 text-sm text-muted-foreground shadow-sm">
            Loading products...
          </div>
        }
      >
        <ExploreProducts />
      </Suspense>
    </PageShell>
  );
}
