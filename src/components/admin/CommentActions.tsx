"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function CommentActions({ commentId, approved }: { commentId: string; approved: boolean }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [confirm, setConfirm] = useState(false);

  const toggleApproval = () => {
    startTransition(async () => {
      await fetch(`/api/comments/${commentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !approved }),
      });
      router.refresh();
    });
  };

  const deleteComment = () => {
    startTransition(async () => {
      await fetch(`/api/comments/${commentId}`, { method: "DELETE" });
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-1.5 flex-shrink-0">
      <button
        onClick={toggleApproval}
        disabled={isPending}
        title={approved ? "Unapprove" : "Approve"}
        className={cn(
          "flex items-center justify-center w-7 h-7 rounded-md transition-colors",
          approved
            ? "text-[var(--ink-faint)] hover:text-amber-500 hover:bg-amber-500/10"
            : "text-green-500 hover:bg-green-500/10"
        )}
      >
        <Check size={14} />
      </button>
      {confirm ? (
        <div className="flex items-center gap-1">
          <button onClick={deleteComment} className="text-xs text-red-500 font-medium">Yes</button>
          <button onClick={() => setConfirm(false)} className="text-xs text-[var(--ink-faint)]">No</button>
        </div>
      ) : (
        <button
          onClick={() => setConfirm(true)}
          title="Delete comment"
          className="flex items-center justify-center w-7 h-7 rounded-md text-[var(--ink-faint)] hover:text-red-500 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
