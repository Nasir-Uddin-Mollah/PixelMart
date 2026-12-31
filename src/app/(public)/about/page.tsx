import { PageShell } from "@/components/layout/page-shell";

export default function AboutPage() {
  return (
    <PageShell
      eyebrow="About"
      title="A marketplace built for digital creators"
      description="PixelMart helps independent makers sell quality digital products and helps buyers find assets they can trust."
    >
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { title: "Curated quality", text: "Products are reviewed so buyers can shop with confidence." },
          { title: "Fair for creators", text: "Creators get a clear platform to publish, sell, and grow." },
          { title: "Built to be useful", text: "From discovery to download, the experience stays simple and fast." },
        ].map((item) => (
          <div key={item.title} className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold text-foreground">{item.title}</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{item.text}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
