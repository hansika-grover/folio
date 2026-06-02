import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { CommentActions } from "@/components/admin/CommentActions";
import { cn } from "@/lib/utils";
import Link from "next/link";

export const metadata: Metadata = { title: "Comments — Admin" };

interface Props {
  searchParams: Promise<{ filter?: string }>;
}

export default async function AdminCommentsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filter = params.filter;
  const approved = filter === "pending" ? false : filter === "approved" ? true : undefined;

  const [comments, approvedCount, pendingCount] = await Promise.all([
    prisma.comment.findMany({
      where: approved !== undefined ? { approved } : {},
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { name: true, email: true, image: true } },
        post: { select: { title: true, slug: true } },
      },
      take: 50,
    }),
    prisma.comment.count({ where: { approved: true } }),
    prisma.comment.count({ where: { approved: false } }),
  ]);

  const tabs = [
    { label: "All", value: "", count: approvedCount + pendingCount },
    { label: "Approved", value: "approved", count: approvedCount },
    { label: "Pending", value: "pending", count: pendingCount },
  ];

  return (
    <div className="max-w-[900px]">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-6">Comments</h1>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[var(--border)]">
        {tabs.map(({ label, value, count }) => (
          <Link
            key={value}
            href={value ? `/admin/comments?filter=${value}` : "/admin/comments"}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              (filter ?? "") === value
                ? "border-[var(--accent)] text-[var(--accent)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
            )}
          >
            {label}
            <span className="ml-1.5 text-xs bg-[var(--surface-raised)] px-1.5 py-0.5 rounded-full text-[var(--ink-faint)]">
              {count}
            </span>
          </Link>
        ))}
      </div>

      {comments.length === 0 ? (
        <div className="text-center py-16 border border-[var(--border)] rounded-xl">
          <p className="text-[var(--ink-muted)]">No comments found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={cn(
                "p-4 rounded-xl border transition-colors",
                comment.approved
                  ? "border-[var(--border)] bg-[var(--surface)]"
                  : "border-amber-500/30 bg-amber-500/5"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="font-medium text-sm text-[var(--ink)]">
                    {comment.author?.name ?? comment.guestName ?? "Anonymous"}                    </span>
                    <span className="text-xs text-[var(--ink-faint)]">{comment.author?.email}</span>
                    <span className="text-xs text-[var(--ink-faint)]">·</span>
                    <time className="text-xs text-[var(--ink-faint)]">
                      {formatDate(comment.createdAt, { month: "short", day: "numeric" })}
                    </time>
                    {!comment.approved && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 font-medium">
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="text-[var(--ink-muted)] text-sm leading-relaxed mb-2">{comment.content}</p>
                  <Link
                    href={`/blog/${comment.post.slug}`}
                    className="text-xs text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                  >
                    On: {comment.post.title}
                  </Link>
                </div>
                <CommentActions commentId={comment.id} approved={comment.approved} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
