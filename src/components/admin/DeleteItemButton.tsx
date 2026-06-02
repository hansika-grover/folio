"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  id: string;
  endpoint: string;
  label: string;
  small?: boolean;
}

export function DeleteItemButton({ id, endpoint, label, small }: Props) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    startTransition(async () => {
      await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      router.refresh();
    });
  };

  if (confirm) {
    return (
      <div className="flex items-center gap-1">
        <button onClick={handleDelete} disabled={isPending}
          className="text-xs text-red-500 font-medium hover:underline">
          {isPending ? "…" : "Delete"}
        </button>
        <button onClick={() => setConfirm(false)}
          className="text-xs text-[var(--ink-faint)] hover:text-[var(--ink)]">
          Cancel
        </button>
      </div>
    );
  }

  return (
    <button onClick={() => setConfirm(true)} aria-label={`Delete ${label}`}
      className={cn(
        "text-[var(--ink-faint)] hover:text-red-500 transition-colors",
        small ? "flex items-center" : ""
      )}>
      {small ? <X size={12} /> : <Trash2 size={14} />}
    </button>
  );
}
