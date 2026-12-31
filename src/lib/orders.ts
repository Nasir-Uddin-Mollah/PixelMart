import { apiRequest } from "./api";

export type PaymentStatus = "unpaid" | "paid";
export type OrderStatus = "pending" | "completed" | "cancelled";

export type OrderItem = {
  productId: string;
  title: string;
  price: number;
  discountPrice?: number;
  unitPrice: number;
  image: string;
};

export type Order = {
  _id: string;
  orderNumber: string;
  checkoutGroupId: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  sellerId: string;
  sellerStoreName: string;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  stripeSessionId?: string;
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type OrderStats = {
  totalOrders: number;
  pendingOrders: number;
  paidOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  totalItemsSold: number;
};

export type OrdersResponse = {
  stats: OrderStats;
  orders: Order[];
};

export type CartItem = {
  productId: string;
  title: string;
  price: number;
  discountPrice?: number;
  unitPrice: number;
  image: string;
  sellerId: string;
  sellerName: string;
  categoryName: string;
  isAvailable: boolean;
};

export type CartResponse = {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
};

export type DownloadLinkResult = {
  productId: string;
  title: string;
  fileUrl: string;
  orderNumber: string | null;
};

export const CART_UPDATED_EVENT = "pixelmart-cart-updated";

export function notifyCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_UPDATED_EVENT));
  }
}

async function unwrap<T>(
  promise: Promise<{ ok: boolean; message: string; data: T | null }>,
  fallbackMessage: string
): Promise<T> {
  const res = await promise;
  if (!res.ok || res.data === null) {
    throw new Error(res.message || fallbackMessage);
  }
  return res.data;
}

export async function fetchCart(): Promise<CartResponse> {
  return unwrap(apiRequest<CartResponse>("/cart"), "Could not load cart.");
}

export async function addToCart(productId: string): Promise<CartResponse> {
  const cart = await unwrap(
    apiRequest<CartResponse>("/cart", {
      method: "POST",
      body: JSON.stringify({ productId }),
    }),
    "Could not add product to cart."
  );
  notifyCartUpdated();
  return cart;
}

export async function removeFromCart(productId: string): Promise<CartResponse> {
  const cart = await unwrap(
    apiRequest<CartResponse>(`/cart/${productId}`, { method: "DELETE" }),
    "Could not remove item from cart."
  );
  notifyCartUpdated();
  return cart;
}

export async function clearCart(): Promise<CartResponse> {
  const cart = await unwrap(
    apiRequest<CartResponse>("/cart", { method: "DELETE" }),
    "Could not clear cart."
  );
  notifyCartUpdated();
  return cart;
}

export type CheckoutRequestInput = {
  type?: "product" | "cart" | "order";
  productIds?: string[];
  productId?: string;
  fromCart?: boolean;
  orderId?: string;
};

// Calls our own Next.js API route (/api/checkout_sessions) which creates the
// Stripe Checkout Session and returns { url }, then redirects to Stripe.
export async function redirectToCheckout(input: CheckoutRequestInput): Promise<void> {
  const res = await fetch("/api/checkout_sessions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const body = (await res.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!res.ok || body.error) {
    throw new Error(body.error || "Could not create checkout session.");
  }

  if (body.url) {
    window.location.assign(body.url);
  } else {
    throw new Error("Stripe checkout URL was missing from the response.");
  }
}

export async function cancelOrder(id: string): Promise<Order> {
  return unwrap(
    apiRequest<Order>(`/orders/${id}/cancel`, { method: "PATCH" }),
    "Could not cancel order."
  );
}

export async function getDownloadLink(
  productId: string
): Promise<DownloadLinkResult> {
  return unwrap(
    apiRequest<DownloadLinkResult>(`/orders/download/${productId}`),
    "Could not get download link."
  );
}
