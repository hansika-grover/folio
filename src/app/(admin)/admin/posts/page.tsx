import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatDateShort } from "@/lib/utils";
import { Plus, Edit, Trash2, Eye, EyeOff } from "lucide-react";
import { PostStatusToggle } from "@/components/admin/PostStatusToggle";
import { DeletePostButton } from "@/components/admin/DeletePostButton";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Posts — Admin" };

interface Props {
  searchParams: Promise<{ status?: string }>;
}

export default async function AdminPostsPage({ searchParams }: Props) {
  const params = await searchParams;
  const statusFilter = params.status?.toUpperCase();

  const where = statusFilter
    ? { status: statusFilter as "PUBLISHED" | "DRAFT" | "ARCHIVED" }
    : {};

  const [posts, counts] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      include: { categories: true, tags: true, _count: { select: { comments: true } } },
    }),
    prisma.post.groupBy({ by: ["status"], _count: true }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c._count]));
  const total = counts.reduce((s, c) => s + c._count, 0);

  const tabs = [
    { label: "All", value: "", count: total },
    { label: "Published", value: "published", count: countMap["PUBLISHED"] ?? 0 },
    { label: "Drafts", value: "draft", count: countMap["DRAFT"] ?? 0 },
    { label: "Archived", value: "archived", count: countMap["ARCHIVED"] ?? 0 },
  ];

  return (
    <div className="max-w-[900px]">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">Posts</h1>
        <Link href="/admin/posts/new" className="btn btn-primary">
          <Plus size={15} /> New post
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-[var(--border)]">
        {tabs.map(({ label, value, count }) => (
          <Link
            key={value}
            href={value ? `/admin/posts?status=${value}` : "/admin/posts"}
            className={cn(
              "px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors",
              (params.status ?? "") === value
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

      {/* Table */}
      {posts.length === 0 ? (
        <div className="text-center py-20 border border-[var(--border)] rounded-xl">
          <p className="text-[var(--ink-muted)] mb-4">No posts yet.</p>
          <Link href="/admin/posts/new" className="btn btn-primary">
            <Plus size={15} /> Create your first post
          </Link>
        </div>
      ) : (
        <div className="border border-[var(--border)] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-raised)]">
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider">Title</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden lg:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden md:table-cell">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden lg:table-cell">Views</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-[var(--surface-raised)] transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <span className="font-medium text-[var(--ink)] line-clamp-1">{post.title}</span>
                      <div className="flex gap-1 mt-1">
                        {post.tags.slice(0, 2).map((t) => (
                          <span key={t.id} className="text-xs text-[var(--ink-faint)]">#{t.name}</span>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-muted)] hidden lg:table-cell">
                    {post.categories[0]?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <PostStatusToggle postId={post.id} currentStatus={post.status} />
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-faint)] hidden md:table-cell">
                    {formatDateShort(post.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-faint)] hidden lg:table-cell">
                    {post.views.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      {post.status === "PUBLISHED" && (
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          className="text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                          aria-label="View post"
                        >
                          <Eye size={15} />
                        </Link>
                      )}
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                        aria-label="Edit post"
                      >
                        <Edit size={15} />
                      </Link>
                      <DeletePostButton postId={post.id} postTitle={post.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
