"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import {
  fetchCategories,
  fetchPublicProducts,
  type Category,
  type Product,
  type ProductListMeta,
} from "@/lib/products";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export function ExploreProducts() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<ProductListMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get("minPrice") || "");
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get("maxPrice") || "");

  const activeCategory = searchParams.get("category") || "";
  const activeSort = searchParams.get("sort") || "newest";
  const currentSearch = searchParams.get("search") || "";

  useEffect(() => {
    setSearchInput(searchParams.get("search") || "");
    setMinPriceInput(searchParams.get("minPrice") || "");
    setMaxPriceInput(searchParams.get("maxPrice") || "");
  }, [queryString, searchParams]);

  useEffect(() => {
    let cancelled = false;
    fetchCategories()
      .then((cats) => {
        if (!cancelled) setCategories(cats);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const params = Object.fromEntries(new URLSearchParams(queryString));
        const result = await fetchPublicProducts({
          search: params.search,
          category: params.category,
          sort: params.sort,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          page: params.page,
          limit: "9",
        });

        if (cancelled) return;
        setProducts(result.products);
        setMeta(result.meta);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load products.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [queryString, reloadKey]);

  const updateQuery = (updates: Record<string, string | undefined>, resetPage = true) => {
    const next = new URLSearchParams(queryString);
    for (const [key, value] of Object.entries(updates)) {
      if (value && value.trim() !== "") {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    if (resetPage) {
      next.delete("page");
    }
    const qs = next.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`);
  };

  const hasFilters = Boolean(
    queryString &&
      ["search", "category", "minPrice", "maxPrice"].some((k) => searchParams.get(k))
  );

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateQuery({
      search: searchInput.trim() || undefined,
      minPrice: minPriceInput || undefined,
      maxPrice: maxPriceInput || undefined,
    });
  };

  const clearFilters = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push(pathname);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search templates, UI kits, icons, code..."
              className="h-11 w-full rounded-full border border-input bg-background pl-11 pr-4 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              min="0"
              step="0.01"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder="Min $"
              aria-label="Minimum price"
              className="h-11 w-24 rounded-full border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50"
            />
            <input
              type="number"
              min="0"
              step="0.01"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder="Max $"
              aria-label="Maximum price"
              className="h-11 w-24 rounded-full border border-input bg-background px-4 text-sm text-foreground outline-none focus:border-primary/50"
            />

            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <SlidersHorizontal className="size-4" />
              Search
            </button>
          </div>
        </form>

        <div className="mt-5 flex flex-col gap-4 border-t border-border/70 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateQuery({ category: undefined })}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                !activeCategory
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>
            {categories.map((cat) => {
              const isSelected = activeCategory === cat.slug || activeCategory === cat._id;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() =>
                    updateQuery({ category: isSelected ? undefined : cat.slug })
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="text-xs font-medium text-muted-foreground">
              Sort by
            </label>
            <select
              id="sort-select"
              value={activeSort}
              onChange={(e) => updateQuery({ sort: e.target.value }, true)}
              className="h-10 rounded-full border border-input bg-background px-4 text-xs font-medium text-foreground outline-none focus:border-primary/50"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {loading
            ? "Loading products..."
            : meta
              ? `${meta.total} ${meta.total === 1 ? "product" : "products"} found${currentSearch ? ` for "${currentSearch}"` : ""}`
              : ""}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
          >
            <X className="size-3.5" />
            Clear filters
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="animate-pulse overflow-hidden rounded-3xl border border-border bg-card"
            >
              <div className="aspect-[4/3] bg-secondary/70" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 rounded bg-secondary" />
                <div className="h-5 w-3/4 rounded bg-secondary" />
                <div className="h-4 w-full rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-destructive/20 bg-card p-8 text-center shadow-sm">
          <p className="text-sm font-semibold text-destructive">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((v) => v + 1)}
            className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-sm">
          <p className="font-heading text-2xl font-semibold text-foreground">No products found</p>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted-foreground">
            {hasFilters
              ? "Try a different search term, category, or price range."
              : "Products published by sellers will appear here. Be the first seller to publish a product!"}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Clear all filters
            </button>
          ) : null}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {meta && meta.totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => updateQuery({ page: String(meta.page - 1) }, false)}
                className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40"
              >
                <ChevronLeft className="size-4" />
                Prev
              </button>

              {Array.from({ length: meta.totalPages }).map((_, i) => {
                const pageNum = i + 1;
                if (
                  meta.totalPages > 7 &&
                  pageNum !== 1 &&
                  pageNum !== meta.totalPages &&
                  Math.abs(pageNum - meta.page) > 1
                ) {
                  if (Math.abs(pageNum - meta.page) === 2) {
                    return (
                      <span key={pageNum} className="px-1 text-muted-foreground">
                        …
                      </span>
                    );
                  }
                  return null;
                }
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => updateQuery({ page: String(pageNum) }, false)}
                    className={`h-10 min-w-10 rounded-full px-3 text-sm font-medium ${
                      pageNum === meta.page
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => updateQuery({ page: String(meta.page + 1) }, false)}
                className="inline-flex h-10 items-center gap-1 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-40"
              >
                Next
                <ChevronRight className="size-4" />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
