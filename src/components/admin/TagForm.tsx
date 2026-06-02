"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { createSlug } from "@/lib/utils";

export function TagForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    startTransition(async () => {
      const res = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug: createSlug(name) }),
      });
      if (!res.ok) { setError("Failed to create. Name may be taken."); return; }
      setName("");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <input type="text" value={name} onChange={(e) => setName(e.target.value)}
        placeholder="Tag name" className="input" required />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={isPending || !name.trim()} className="btn btn-primary w-full">
        <Plus size={14} /> {isPending ? "Adding…" : "Add tag"}
      </button>
    </form>
  );
}
