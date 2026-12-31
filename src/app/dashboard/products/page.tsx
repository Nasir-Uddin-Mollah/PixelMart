"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Edit3,
  Eye,
  Package,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import {
  fetchCategories,
  formatPrice,
  getEffectivePrice,
  type Category,
  type Product,
} from "@/lib/products";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type MyProductsResponse = {
  role: "buyer" | "seller" | "admin";
  products: Product[];
};

type FormState = {
  title: string;
  categoryId: string;
  price: string;
  discountPrice: string;
  imagesText: string;
  tagsText: string;
  fileUrl: string;
  description: string;
  status: "active" | "inactive";
};

const emptyForm = (categoryId = ""): FormState => ({
  title: "",
  categoryId,
  price: "",
  discountPrice: "",
  imagesText: "",
  tagsText: "",
  fileUrl: "",
  description: "",
  status: "active",
});

const inputClass =
  "mt-2 w-full rounded-2xl border border-input bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary/50 focus:ring-3 focus:ring-primary/10";

export default function DashboardProductsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [role, setRole] = useState<"buyer" | "seller" | "admin">("seller");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusCode, setStatusCode] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!session) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [myRes, cats] = await Promise.all([
          apiRequest<MyProductsResponse>("/products/my"),
          fetchCategories().catch(() => [] as Category[]),
        ]);

        if (cancelled) return;

        setCategories(cats);

        if (!myRes.ok || !myRes.data) {
          setError(myRes.message || "Could not load products.");
          setStatusCode(myRes.status);
          return;
        }

        setRole(myRes.data.role);
        setProducts(myRes.data.products);
        setStatusCode(200);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (!isPending) {
      void load();
    }

    return () => {
      cancelled = true;
    };
  }, [session, isPending, reloadKey]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(emptyForm(categories[0]?._id || ""));
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setForm({
      title: product.title,
      categoryId: product.category?.id || String(product.categoryId),
      price: String(product.price),
      discountPrice:
        product.discountPrice !== undefined ? String(product.discountPrice) : "",
      imagesText: (product.images || []).join(", "),
      tagsText: (product.tags || []).join(", "),
      fileUrl: product.fileUrl || "",
      description: product.description,
      status: product.status,
    });
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    const priceNum = Number(form.price);
    if (form.title.trim().length < 3) {
      setFormError("Title must be at least 3 characters.");
      return;
    }
    if (form.description.trim().length < 10) {
      setFormError("Description must be at least 10 characters.");
      return;
    }
    if (!form.categoryId) {
      setFormError("Please choose a category.");
      return;
    }
    if (form.price.trim() === "" || !Number.isFinite(priceNum) || priceNum < 0) {
      setFormError("Enter a valid non-negative price.");
      return;
    }
    if (form.discountPrice.trim() !== "") {
      const disc = Number(form.discountPrice);
      if (!Number.isFinite(disc) || disc < 0 || disc >= priceNum) {
        setFormError("Discount price must be non-negative and lower than the regular price.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: priceNum,
        discountPrice: form.discountPrice.trim() !== "" ? Number(form.discountPrice) : null,
        categoryId: form.categoryId,
        images: form.imagesText.split(",").map((s) => s.trim()).filter(Boolean),
        tags: form.tagsText.split(",").map((s) => s.trim()).filter(Boolean),
        fileUrl: form.fileUrl.trim(),
        status: form.status,
      };

      const res = editingProduct
        ? await apiRequest<Product>(`/products/${editingProduct._id}`, {
            method: "PATCH",
            body: JSON.stringify(payload),
          })
        : await apiRequest<Product>("/products", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      if (!res.ok || !res.data) {
        setFormError(res.message || "Could not save product.");
        return;
      }

      const saved = res.data;
      if (editingProduct) {
        setProducts((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
      } else {
        setProducts((prev) => [saved, ...prev]);
      }

      setModalOpen(false);
      setFeedback(res.message);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (product: Product) => {
    setActingId(product._id);
    setFeedback("");
    setError("");

    try {
      const nextStatus = product.status === "active" ? "inactive" : "active";
      const res = await apiRequest<Product>(`/products/${product._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok || !res.data) {
        setError(res.message || "Could not update status.");
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? res.data! : p))
      );
      setFeedback(`"${product.title}" is now ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActingId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    setActingId(product._id);
    setFeedback("");

    try {
      const res = await apiRequest(`/products/${product._id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setError(res.message || "Could not delete product.");
        return;
      }

      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setConfirmDeleteId(null);
      setFeedback(`"${product.title}" deleted successfully.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setActingId(null);
    }
  };

  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#fbf7f0_0%,#f6f1e8_100%)] px-4 py-8 dark:bg-[linear-gradient(180deg,#1f1d1a_0%,#181714_100%)] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href="/dashboard" className="text-sm font-medium text-primary hover:underline">
              ← Back to dashboard
            </Link>
            <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase mt-4">
              {isAdmin ? "Admin" : "Seller"}
            </p>
            <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {isAdmin ? "Manage marketplace products" : "My products"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isAdmin
                ? "View all listed products, toggle visibility, or remove listings."
                : "Create, edit, and manage your digital product listings."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {statusCode === 200 && !isAdmin ? (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="size-4" />
                Add product
              </button>
            ) : null}
          </div>
        </div>

        {isPending || loading ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8 text-sm text-muted-foreground">
            Loading products...
          </div>
        ) : !session ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8">
            <p className="font-semibold text-foreground">Please log in</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Log in with a seller or admin account to manage products.
            </p>
            <Link
              href="/login"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground"
            >
              Log in
            </Link>
          </div>
        ) : statusCode === 403 || (statusCode && statusCode !== 200) ? (
          <div className="mt-8 rounded-3xl border border-border bg-card p-8">
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 size-6 shrink-0 text-primary" />
              <div>
                <h2 className="font-heading text-2xl font-semibold text-foreground">
                  Seller access required
                </h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {error || "Only sellers and admins can manage products. Buyers can apply to become a seller."}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/become-seller"
                    className="inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Apply to become a seller
                  </Link>
                  <Link
                    href="/explore"
                    className="inline-flex h-10 items-center justify-center rounded-full border border-border px-5 text-sm font-medium text-foreground hover:bg-secondary"
                  >
                    Explore products
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            {feedback ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-foreground">
                {feedback}
              </p>
            ) : null}
            {error ? (
              <p className="mt-6 rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}

            {products.length === 0 ? (
              <div className="mt-8 rounded-[2rem] border border-border bg-card p-10 text-center shadow-sm">
                <Package className="mx-auto size-12 text-primary/50" />
                <h2 className="mt-4 font-heading text-2xl font-semibold text-foreground">
                  {isAdmin ? "No products on the platform yet" : "You haven’t listed any products yet"}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-muted-foreground">
                  {isAdmin
                    ? "Products created by sellers will appear here."
                    : "Add your first digital product and it will appear on the Explore page right away."}
                </p>
                {!isAdmin ? (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <Plus className="size-4" />
                    Add your first product
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {products.map((product) => {
                  const isActing = actingId === product._id;
                  const img = product.images?.[0];
                  return (
                    <div
                      key={product._id}
                      className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex flex-col gap-5 md:flex-row md:items-start">
                        <div className="h-24 w-full shrink-0 overflow-hidden rounded-2xl bg-secondary md:h-24 md:w-28">
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt={product.title} className="h-full w-full object-cover" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-primary/40">
                              <Package className="size-8" />
                            </div>
                          )}
                        </div>

                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="font-heading text-xl font-semibold text-foreground">
                              {product.title}
                            </h2>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                product.status === "active"
                                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                  : "bg-secondary text-muted-foreground"
                              }`}
                            >
                              {product.status}
                            </span>
                          </div>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {product.category?.name || "Uncategorized"}
                            {isAdmin ? ` · Seller: ${product.seller?.storeName || product.seller?.name || product.sellerId}` : ""}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                            <span className="font-semibold text-foreground">
                              {formatPrice(getEffectivePrice(product))}
                            </span>
                            {product.discountPrice !== undefined &&
                            product.discountPrice < product.price ? (
                              <span className="text-xs text-muted-foreground line-through">
                                {formatPrice(product.price)}
                              </span>
                            ) : null}
                            <span className="text-xs text-muted-foreground">
                              Updated {new Date(product.updatedAt).toLocaleDateString()}
                            </span>
                          </div>

                          {confirmDeleteId === product._id ? (
                            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3">
                              <p className="text-xs font-medium text-destructive">
                                Delete this product permanently?
                              </p>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={isActing}
                                  onClick={() => handleDelete(product)}
                                  className="rounded-full bg-destructive px-3 py-1 text-xs font-semibold text-white disabled:opacity-60"
                                >
                                  {isActing ? "Deleting..." : "Yes, delete"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 flex flex-wrap items-center gap-2">
                              {!isAdmin ? (
                                <button
                                  type="button"
                                  onClick={() => openEditModal(product)}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary"
                                >
                                  <Edit3 className="size-3.5" />
                                  Edit
                                </button>
                              ) : null}

                              <button
                                type="button"
                                disabled={isActing}
                                onClick={() => handleToggleStatus(product)}
                                className="inline-flex h-9 items-center rounded-full border border-border bg-background px-4 text-xs font-medium text-foreground hover:bg-secondary disabled:opacity-60"
                              >
                                {product.status === "active" ? "Deactivate" : "Activate"}
                              </button>

                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(product._id)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-destructive/25 px-4 text-xs font-medium text-destructive hover:bg-destructive/5"
                              >
                                <Trash2 className="size-3.5" />
                                Delete
                              </button>

                              {product.status === "active" ? (
                                <Link
                                  href={`/products/${product._id}`}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary/10 px-4 text-xs font-semibold text-primary hover:bg-primary/15"
                                >
                                  <Eye className="size-3.5" />
                                  View live
                                </Link>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-border bg-background p-6 shadow-xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                  {editingProduct ? "Update listing" : "New listing"}
                </p>
                <h2 className="mt-1 font-heading text-2xl font-semibold text-foreground">
                  {editingProduct ? "Edit product" : "Add a new product"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-full border border-border p-2 text-muted-foreground hover:bg-secondary"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground">Product title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Modern SaaS Dashboard UI Kit"
                  className={inputClass}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="text-sm font-medium text-foreground">Category *</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className={inputClass}
                  >
                    {categories.length === 0 ? (
                      <option value="">No categories found</option>
                    ) : null}
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Price ($) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="29"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Discount price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Image URL</label>
                <input
                  type="url"
                  value={form.imagesText}
                  onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
                  placeholder="https://... (comma-separated for multiple images)"
                  className={inputClass}
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Paste a direct image URL. Leave blank for a placeholder cover.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Tags (comma separated)</label>
                <input
                  type="text"
                  value={form.tagsText}
                  onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                  placeholder="ui kit, dashboard, figma"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">File / Delivery URL (optional)</label>
                <input
                  type="url"
                  value={form.fileUrl}
                  onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                  placeholder="https://... (private download link — not shown publicly)"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Description *</label>
                <textarea
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what’s included, file formats, and how buyers can use it..."
                  className={`${inputClass} min-h-28`}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground">Visibility</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as "active" | "inactive" })
                  }
                  className={inputClass}
                >
                  <option value="active">Active (visible on Explore)</option>
                  <option value="inactive">Inactive (hidden from Explore)</option>
                </select>
              </div>

              {formError ? (
                <p className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                  {formError}
                </p>
              ) : null}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                >
                  {submitting
                    ? "Saving..."
                    : editingProduct
                      ? "Save changes"
                      : "Publish product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
