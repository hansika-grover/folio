"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";

type Status = "PUBLISHED" | "DRAFT" | "ARCHIVED";

const labels: Record<Status, string> = {
  PUBLISHED: "published",
  DRAFT: "draft",
  ARCHIVED: "archived",
};

export function PostStatusToggle({ postId, currentStatus }: { postId: string; currentStatus: string }) {
  const [status, setStatus] = useState<Status>(currentStatus as Status);
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleChange = (next: Status) => {
    setOpen(false);
    startTransition(async () => {
      const res = await fetch(`/api/posts/${postId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (res.ok) setStatus(next);
    });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        disabled={isPending}
        className={cn(
          "status-badge cursor-pointer hover:opacity-80 transition-opacity",
          `status-${status.toLowerCase()}`
        )}
      >
        <span className={cn(
          "inline-block w-1.5 h-1.5 rounded-full",
          status === "PUBLISHED" ? "bg-green-500" :
          status === "DRAFT" ? "bg-amber-500" : "bg-gray-400"
        )} />
        {labels[status]}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-full mt-1 z-20 bg-[var(--surface)] border border-[var(--border)] rounded-lg overflow-hidden shadow-lg w-32">
            {(["PUBLISHED", "DRAFT", "ARCHIVED"] as Status[]).map((s) => (
              <button
                key={s}
                onClick={() => handleChange(s)}
                className={cn(
                  "w-full text-left px-3 py-2 text-xs font-medium transition-colors",
                  s === status ? "text-[var(--accent)] bg-[var(--accent-subtle)]" :
                  "text-[var(--ink-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]"
                )}
              >
                {labels[s]}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
