import { API_BASE } from "./api";

export type ProductStatus = "active" | "inactive";

export type Product = {
  _id: string;
  title: string;
  description: string;
  price: number;
  discountPrice?: number;
  categoryId: string;
  sellerId: string;
  images: string[];
  tags: string[];
  fileUrl?: string;
  status: ProductStatus;
  salesCount: number;
  ratingAvg?: number;
  ratingCount?: number;
  createdAt: string;
  updatedAt: string;
  category?: { id: string; name: string; slug: string } | null;
  seller?: { id: string; name: string; storeName: string } | null;
};

export type Category = {
  _id: string;
  name: string;
  slug: string;
  isActive: boolean;
};

export type ProductListMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function getEffectivePrice(product: Pick<Product, "price" | "discountPrice">) {
  return product.discountPrice !== undefined && product.discountPrice !== null
    ? product.discountPrice
    : product.price;
}

export function formatPrice(value: number) {
  return Number.isInteger(value) ? `$${value}` : `$${value.toFixed(2)}`;
}

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch(`${API_BASE}/categories`, { cache: "no-store" });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new Error(body?.message || "Could not load categories.");
  }
  return body.data as Category[];
}

export async function fetchPublicProducts(
  params: Record<string, string | undefined>
): Promise<{ products: Product[]; meta: ProductListMeta }> {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, value);
    }
  }

  const query = searchParams.toString();
  const res = await fetch(`${API_BASE}/products${query ? `?${query}` : ""}`, {
    cache: "no-store",
  });
  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.success) {
    throw new Error(body?.message || "Could not load products.");
  }

  return body.data as { products: Product[]; meta: ProductListMeta };
}
