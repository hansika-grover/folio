import type { Metadata } from "next";
import { PostCard } from "@/components/blog/PostCard";
import { prisma } from "@/lib/prisma";
import { SearchInput } from "@/components/search/SearchInput";

export const metadata: Metadata = {
  title: "Search",
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";

  const posts = query
    ? await prisma.post.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { excerpt: { contains: query, mode: "insensitive" } },
            { content: { contains: query, mode: "insensitive" } },
            { tags: { some: { name: { contains: query, mode: "insensitive" } } } },
          ],
        },
        orderBy: { publishedAt: "desc" },
        take: 20,
        include: { author: true, tags: true, categories: true },
      })
    : [];

  return (
    <div className="layout-wrap py-12 md:py-16 page-enter">
      <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)] mb-8">Search</h1>

      <div className="max-w-[600px] mb-10">
        <SearchInput defaultValue={query} />
      </div>

      {query && (
        <p className="text-sm text-[var(--ink-muted)] mb-8">
          {posts.length === 0
            ? `No results for "${query}"`
            : `${posts.length} result${posts.length === 1 ? "" : "s"} for "${query}"`}
        </p>
      )}

      {posts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      {!query && (
        <div className="py-12 text-center text-[var(--ink-faint)]">
          <p>Type to search posts by title, content, or tag.</p>
        </div>
      )}
    </div>
  );
}
