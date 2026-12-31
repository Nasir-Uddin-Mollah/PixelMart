import { PageShell } from "@/components/layout/page-shell";
import { SellerApplicationPanel } from "./seller-application-panel";

export default function BecomeSellerPage() {
  return (
    <PageShell
      eyebrow="Become a Seller"
      title="Turn your digital work into income"
      description="Apply to sell templates, UI kits, source code, and creative assets on PixelMart. Admin approval is required before seller access is enabled."
    >
      <SellerApplicationPanel />
    </PageShell>
  );
}
