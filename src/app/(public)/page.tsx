import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PostCard } from "@/components/blog/PostCard";
import { prisma } from "@/lib/prisma";

async function getFeaturedPost() {
  return prisma.post.findFirst({
    where: { status: "PUBLISHED", featured: true },
    orderBy: { publishedAt: "desc" },
    include: { author: true, tags: true, categories: true },
  });
}

async function getRecentPosts() {
  return prisma.post.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    take: 6,
    include: { author: true, tags: true, categories: true },
  });
}

export default async function HomePage() {
  const [featured, recentPosts] = await Promise.all([
    getFeaturedPost(),
    getRecentPosts(),
  ]);

  const hero = featured ?? recentPosts[0] ?? null;
  const remaining = featured ? recentPosts.slice(0, 5) : recentPosts.slice(1, 6);
  const sidebarPosts = remaining.slice(0, 3);
  const gridPosts = remaining.slice(3);

  return (
    <div className="layout-wrap py-12 md:py-16 page-enter">
      {/* Hero section */}
      {hero && (
        <section className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2">
              <PostCard post={hero} featured />
            </div>
            <aside className="lg:border-l lg:border-[var(--border)] lg:pl-10">
              <h2 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)] mb-6">
                Recent
              </h2>
              <div className="flex flex-col divide-y divide-[var(--border)]">
                {sidebarPosts.map((post) => (
                  <PostCard key={post.id} post={post} compact />
                ))}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Divider */}
      {gridPosts.length > 0 && (
        <>
          <div className="flex items-center gap-4 mb-10">
            <hr className="flex-1 border-[var(--border)]" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">
              More writing
            </span>
            <hr className="flex-1 border-[var(--border)]" />
          </div>

          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {gridPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </section>
        </>
      )}

      {/* CTA */}
      <div className="text-center pt-4">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
        >
          Browse all posts <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
