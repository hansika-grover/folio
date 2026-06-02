"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { formatDate } from "@/lib/utils";
import { MessageSquare, Send } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: Date;
  author?: {
    name?: string | null;
    image?: string | null;
  } | null;
  guestName?: string | null;
  replies?: Comment[];
}

interface CommentsProps {
  postId: string;
  initialComments: Comment[];
}

function Avatar({
  name,
  image,
}: {
  name?: string | null;
  image?: string | null;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name ?? "User"}
        width={32}
        height={32}
        className="rounded-full"
      />
    );
  }

  const initials = (name ?? "?")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="w-8 h-8 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)]">
      {initials}
    </div>
  );
}

function CommentItem({
  comment,
  depth = 0,
}: {
  comment: Comment;
  depth?: number;
}) {
  const displayName =
    comment.author?.name ||
    comment.guestName ||
    "Anonymous";

  return (
    <div className={depth > 0 ? "ml-10 mt-4" : ""}>
      <div className="flex gap-3">
        <Avatar
          name={displayName}
          image={comment.author?.image}
        />

        <div className="flex-1">
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="font-medium text-sm text-[var(--ink)]">
              {displayName}
            </span>

            <time className="text-xs text-[var(--ink-faint)]">
              {formatDate(comment.createdAt, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </div>

          <p className="text-[var(--ink-muted)] text-sm leading-relaxed">
            {comment.content}
          </p>
        </div>
      </div>

      {comment.replies?.map((reply) => (
        <CommentItem
          key={reply.id}
          comment={reply}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export function Comments({
  postId,
  initialComments,
}: CommentsProps) {
  const { data: session } = useSession();

  const [comments, setComments] =
    useState(initialComments);

  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] = useState("");

  const handleSubmit = async (
    e: React.FormEvent
  ) => {
    e.preventDefault();

    if (!content.trim()) return;

    if (!session && !name.trim()) {
      setError("Name is required.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch(
        `/api/posts/${postId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content,
            name,
            email,
          }),
        }
      );

      if (!res.ok) {
        throw new Error("Failed to post comment");
      }

      const newComment = await res.json();

      setComments((prev) => [
        newComment,
        ...prev,
      ]);

      setContent("");
      setName("");
      setEmail("");
    } catch {
      setError(
        "Failed to post comment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-16 pt-10 border-t border-[var(--border)]">
      <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight mb-8">
        <MessageSquare size={20} />
        {comments.length}{" "}
        {comments.length === 1
          ? "Comment"
          : "Comments"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="mb-10"
      >
        <div className="space-y-3">
          {!session && (
            <>
              <input
                type="text"
                placeholder="Your name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                className="input"
                required
              />

              <input
                type="email"
                placeholder="Email (optional)"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                className="input"
              />
            </>
          )}

          <textarea
            value={content}
            onChange={(e) =>
              setContent(e.target.value)
            }
            placeholder="Share your thoughts..."
            rows={4}
            className="input resize-none"
            maxLength={2000}
          />

          {error && (
            <p className="text-sm text-red-500">
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                !content.trim() || submitting
              }
              className="btn btn-primary"
            >
              <Send size={14} />
              {submitting
                ? "Posting..."
                : "Post comment"}
            </button>
          </div>
        </div>
      </form>

      {comments.length === 0 ? (
        <p className="text-[var(--ink-faint)] text-sm text-center py-8">
          No comments yet. Be the first!
        </p>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
            />
          ))}
        </div>
      )}
    </section>
  );
}