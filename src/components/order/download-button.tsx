"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { getDownloadLink } from "@/lib/orders";

export function DownloadButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDownload = async () => {
    setError("");
    setLoading(true);

    // Open the tab synchronously so browsers don't block it as a popup after await
    const tab = window.open("about:blank", "_blank");

    try {
      const result = await getDownloadLink(productId);

      if (tab) {
        tab.location.href = result.fileUrl;
      } else {
        window.open(result.fileUrl, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      if (tab) tab.close();
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleDownload}
        disabled={loading}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        <Download className="size-3.5" />
        {loading ? "Preparing..." : "Download"}
      </button>
      {error ? (
        <p className="mt-2 max-w-xs text-xs leading-5 text-destructive">{error}</p>
      ) : null}
    </div>
  );
}
