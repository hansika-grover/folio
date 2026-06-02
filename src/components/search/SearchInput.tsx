"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { Search } from "lucide-react";
import { useDebouncedCallback } from "use-debounce";

export function SearchInput({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();

  const handleSearch = useDebouncedCallback((value: string) => {
    const params = new URLSearchParams();
    if (value) params.set("q", value);
    router.push(`/search?${params.toString()}`);
  }, 300);

  return (
    <div className="relative">
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]"
      />
      <input
        type="search"
        defaultValue={defaultValue}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search posts…"
        className="input pl-10 text-base h-12"
        autoFocus
      />
    </div>
  );
}
