import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, Eye, MessageSquare, TrendingUp, Plus, ArrowRight } from "lucide-react";
import { formatDateShort } from "@/lib/utils";

export default async function AdminDashboard() {
  const [totalPosts, published, drafts, totalComments, recentPosts, pendingComments] = await Promise.all([
    prisma.post.count(),
    prisma.post.count({ where: { status: "PUBLISHED" } }),
    prisma.post.count({ where: { status: "DRAFT" } }),
    prisma.comment.count(),
    prisma.post.findMany({
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { categories: true },
    }),
    prisma.comment.count({ where: { approved: false } }),
  ]);

  const totalViews = await prisma.post.aggregate({ _sum: { views: true } });

  const stats = [
    { label: "Total posts", value: totalPosts, icon: FileText, href: "/admin/posts" },
    { label: "Published", value: published, icon: TrendingUp, href: "/admin/posts?status=published" },
    { label: "Total views", value: (totalViews._sum.views ?? 0).toLocaleString(), icon: Eye, href: "/admin/posts" },
    { label: "Comments", value: totalComments, icon: MessageSquare, href: "/admin/comments" },
  ];

  return (
    <div className="max-w-[900px]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">Dashboard</h1>
          <p className="text-sm text-[var(--ink-faint)] mt-0.5">Overview of your blog</p>
        </div>
        <Link href="/admin/posts/new" className="btn btn-primary">
          <Plus size={16} /> New post
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="p-5 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] hover:border-[var(--border-strong)] transition-colors group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-[var(--ink-faint)] font-medium uppercase tracking-wider">{label}</span>
              <Icon size={14} className="text-[var(--ink-faint)] group-hover:text-[var(--accent)] transition-colors" />
            </div>
            <p className="text-2xl font-bold text-[var(--ink)] tracking-tight">{value}</p>
          </Link>
        ))}
      </div>

      {/* Alerts */}
      {(drafts > 0 || pendingComments > 0) && (
        <div className="mb-8 space-y-3">
          {drafts > 0 && (
            <div className="flex items-center justify-between p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 text-sm">
              <span className="text-amber-600 dark:text-amber-400">
                <strong>{drafts}</strong> unpublished draft{drafts > 1 ? "s" : ""}
              </span>
              <Link href="/admin/posts?status=draft" className="text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1">
                View <ArrowRight size={12} />
              </Link>
            </div>
          )}
          {pendingComments > 0 && (
            <div className="flex items-center justify-between p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 text-sm">
              <span className="text-blue-600 dark:text-blue-400">
                <strong>{pendingComments}</strong> comment{pendingComments > 1 ? "s" : ""} awaiting approval
              </span>
              <Link href="/admin/comments?filter=pending" className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                Review <ArrowRight size={12} />
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Recent posts table */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--ink)]">Recent posts</h2>
          <Link href="/admin/posts" className="text-sm text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors">
            View all
          </Link>
        </div>
        <div className="border border-[var(--border)] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface-raised)]">
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider">Title</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden md:table-cell">Status</th>
                <th className="text-left px-4 py-3 font-medium text-[var(--ink-faint)] text-xs uppercase tracking-wider hidden md:table-cell">Updated</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {recentPosts.map((post, i) => (
                <tr key={post.id} className={i < recentPosts.length - 1 ? "border-b border-[var(--border)]" : ""}>
                  <td className="px-4 py-3">
                    <span className="font-medium text-[var(--ink)] line-clamp-1">{post.title}</span>
                    {post.categories[0] && (
                      <span className="text-xs text-[var(--ink-faint)] block mt-0.5">{post.categories[0].name}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`status-badge status-${post.status.toLowerCase()}`}>
                      {post.status.toLowerCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[var(--ink-faint)] hidden md:table-cell">
                    {formatDateShort(post.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="text-xs text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
