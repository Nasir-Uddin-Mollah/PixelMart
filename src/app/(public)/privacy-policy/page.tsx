import { PageShell } from "@/components/layout/page-shell";

export default function PrivacyPolicyPage() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy Policy"
      description="How PixelMart collects, uses, and protects your information."
    >
      <div className="prose prose-sm max-w-none rounded-3xl border border-border bg-card p-6 text-muted-foreground">
        <p>We collect account information you provide (name, email, profile photo) to create and manage your PixelMart account.</p>
        <p className="mt-4">Order and payment records are stored to provide purchase history, support, and secure downloads. Payment card details are handled by the payment provider, not stored by PixelMart.</p>
        <p className="mt-4">We do not sell your personal data. You can contact support@pixelmart.store for privacy-related requests.</p>
      </div>
    </PageShell>
  );
}
