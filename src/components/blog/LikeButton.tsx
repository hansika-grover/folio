"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

interface LikeButtonProps {
  postId: string;
  initialLikes: number;
}

export function LikeButton({ postId, initialLikes }: LikeButtonProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [isPending, setIsPending] = useState(false);

  async function handleLike() {
    if (liked || isPending) return;

    setIsPending(true);

    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("Failed to like post");
      }

      const data = (await res.json()) as { count: number };

      setLikes(data.count);
      setLiked(true);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleLike}
      disabled={liked || isPending}
      aria-pressed={liked}
      aria-label={liked ? "Post liked" : "Like post"}
      className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-faint)] transition-colors hover:text-red-500 disabled:cursor-default disabled:hover:text-red-500"
    >
      <Heart size={14} fill={liked ? "currentColor" : "none"} />
      {likes}
    </button>
  );
}
