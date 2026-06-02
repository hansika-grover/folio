"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle } from "lucide-react";

export function DeletePostButton({ postId, postTitle }: { postId: string; postTitle: string }) {
  const [confirm, setConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleDelete = () => {
    startTransition(async () => {
      await fetch(`/api/posts/${postId}`, { method: "DELETE" });
      router.refresh();
    });
  };

  if (confirm) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-[var(--ink-faint)] hidden sm:inline">Sure?</span>
        <button
          onClick={handleDelete}
          disabled={isPending}
          className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors disabled:opacity-50"
        >
          {isPending ? "…" : "Yes"}
        </button>
        <button
          onClick={() => setConfirm(false)}
          className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors"
        >
          No
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirm(true)}
      className="text-[var(--ink-faint)] hover:text-red-500 transition-colors"
      aria-label={`Delete ${postTitle}`}
    >
      <Trash2 size={15} />
    </button>
  );
}
