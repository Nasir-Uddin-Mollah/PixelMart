import { PageShell } from "@/components/layout/page-shell";
import { CartView } from "./cart-view";

export default function CartPage() {
  return (
    <PageShell
      eyebrow="Shopping Cart"
      title="Review your digital picks"
      description="Pay securely with Stripe. Your download links unlock as soon as payment is confirmed."
    >
      <CartView />
    </PageShell>
  );
}
