"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = query.trim();
    if (!value) {
      router.push("/explore");
      return;
    }
    router.push(`/explore?search=${encodeURIComponent(value)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 flex w-full max-w-2xl flex-col gap-3 sm:flex-row"
    >
      <label className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search UI kits, templates, icons..."
          className="h-12 w-full rounded-full border border-border bg-background pr-4 pl-11 text-sm text-foreground shadow-sm outline-none ring-0 placeholder:text-muted-foreground focus:border-primary/50 focus:ring-3 focus:ring-primary/10"
        />
      </label>
      <button
        type="submit"
        className="inline-flex h-12 items-center justify-center rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Search assets
      </button>
    </form>
  );
}
