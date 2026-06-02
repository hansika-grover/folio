import type { Metadata } from "next";
import Link from "next/link";
import { PostCard } from "@/components/blog/PostCard";
import { prisma } from "@/lib/prisma";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Writing",
  description: "All posts and essays.",
};

const POSTS_PER_PAGE = 9;

interface BlogPageProps {
  searchParams: Promise<{ page?: string; category?: string; tag?: string }>;
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page ?? "1"));
  const categorySlug = params.category;
  const tagSlug = params.tag;

  const where = {
    status: "PUBLISHED" as const,
    ...(categorySlug && {
      categories: { some: { slug: categorySlug } },
    }),
    ...(tagSlug && {
      tags: { some: { slug: tagSlug } },
    }),
  };

  const [posts, total, categories, tags] = await Promise.all([
    prisma.post.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * POSTS_PER_PAGE,
      take: POSTS_PER_PAGE,
      include: { author: true, tags: true, categories: true },
    }),
    prisma.post.count({ where }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  const totalPages = Math.ceil(total / POSTS_PER_PAGE);
  const activeCategory = categories.find((c) => c.slug === categorySlug);
  const activeTag = tags.find((t) => t.slug === tagSlug);

  const filterLabel = activeCategory?.name ?? activeTag?.name ?? null;

  return (
    <div className="layout-wrap py-12 md:py-16 page-enter">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink)] mb-3">
          {filterLabel ? filterLabel : "Writing"}
        </h1>
        <p className="text-[var(--ink-muted)]">
          {total} {total === 1 ? "post" : "posts"}
          {filterLabel ? ` tagged "${filterLabel}"` : ""}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-10">
        <Link
          href="/blog"
          className={cn(
            "tag-pill",
            !categorySlug && !tagSlug ? "!bg-[var(--accent)] !text-white !border-[var(--accent)]" : ""
          )}
        >
          All
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/blog?category=${cat.slug}`}
            className={cn(
              "tag-pill",
              categorySlug === cat.slug
                ? "!bg-[var(--accent)] !text-white !border-[var(--accent)]"
                : ""
            )}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Tag cloud */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-10 pb-8 border-b border-[var(--border)]">
          <span className="text-xs text-[var(--ink-faint)] self-center mr-1">Topics:</span>
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/blog?tag=${tag.slug}`}
              className={cn(
                "tag-pill text-xs",
                tagSlug === tag.slug
                  ? "!bg-[var(--accent)] !text-white !border-[var(--accent)]"
                  : ""
              )}
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Posts */}
      {posts.length === 0 ? (
        <div className="text-center py-24">
          <p className="text-[var(--ink-muted)] text-lg">No posts found.</p>
          <Link href="/blog" className="mt-4 inline-block text-sm text-[var(--accent)]">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          {page > 1 && (
            <Link
              href={`/blog?page=${page - 1}${categorySlug ? `&category=${categorySlug}` : ""}${tagSlug ? `&tag=${tagSlug}` : ""}`}
              className="btn btn-ghost"
            >
              <ChevronLeft size={16} /> Previous
            </Link>
          )}
          <div className="flex items-center gap-1 mx-2">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={`/blog?page=${p}${categorySlug ? `&category=${categorySlug}` : ""}${tagSlug ? `&tag=${tagSlug}` : ""}`}
                className={cn(
                  "w-8 h-8 flex items-center justify-center rounded-md text-sm font-medium transition-colors",
                  p === page
                    ? "bg-[var(--accent)] text-white"
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-raised)] hover:text-[var(--ink)]"
                )}
              >
                {p}
              </Link>
            ))}
          </div>
          {page < totalPages && (
            <Link
              href={`/blog?page=${page + 1}${categorySlug ? `&category=${categorySlug}` : ""}${tagSlug ? `&tag=${tagSlug}` : ""}`}
              className="btn btn-ghost"
            >
              Next <ChevronRight size={16} />
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
