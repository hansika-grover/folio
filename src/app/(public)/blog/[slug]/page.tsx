import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate, extractToc } from "@/lib/utils";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { Comments } from "@/components/blog/Comments";
import { LikeButton } from "@/components/blog/LikeButton";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

async function getPost(slug: string) {
  const post = await prisma.post.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      author: true,
      tags: true,
      categories: true,
      _count: {
        select: { likes: true },
      },
      comments: {
        where: { approved: true, parentId: null },
        orderBy: { createdAt: "desc" },
        include: {
          author: true,
          replies: {
            where: { approved: true },
            include: { author: true },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  if (!post) return null;

  // Increment views (fire and forget)
  prisma.post.update({
    where: { id: post.id },
    data: { views: { increment: 1 } },
  }).catch(() => {});

  return post;
}

async function getAdjacentPosts(publishedAt: Date) {
  const [prev, next] = await Promise.all([
    prisma.post.findFirst({
      where: { status: "PUBLISHED", publishedAt: { lt: publishedAt } },
      orderBy: { publishedAt: "desc" },
      select: { slug: true, title: true },
    }),
    prisma.post.findFirst({
      where: { status: "PUBLISHED", publishedAt: { gt: publishedAt } },
      orderBy: { publishedAt: "asc" },
      select: { slug: true, title: true },
    }),
  ]);
  return { prev, next };
}

export async function generateMetadata({ params }: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.post.findUnique({
    where: { slug },
    include: { author: true, tags: true, categories: true },
  });
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name ?? ""],
      images: post.coverImage ? [{ url: post.coverImage }] : [],
    },
  };
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const { prev, next } = await getAdjacentPosts(post.publishedAt!);
  const toc = extractToc(post.content);

  // Inject IDs into headings for TOC
  const contentWithIds = post.content.replace(
    /<h([2-3])>(.*?)<\/h[2-3]>/gi,
    (_, level, text) => {
      const plain = text.replace(/<[^>]*>/g, "");
      const id = plain.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");
      return `<h${level} id="${id}">${text}</h${level}>`;
    }
  );

  return (
    <div className="page-enter">
      {/* Cover image */}
      {post.coverImage && (
        <div className="w-full aspect-[3/1] md:aspect-[4/1] overflow-hidden bg-[var(--surface-raised)] mb-0">
          <Image
            src={post.coverImage}
            alt={post.title}
            width={1400}
            height={500}
            className="w-full h-full object-cover"
            priority
          />
        </div>
      )}

      <div className="layout-wrap py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-12 lg:gap-16">
          {/* Main content */}
          <article className="min-w-0 max-w-[720px]">
            {/* Meta header */}
            <header className="mb-10">
              {/* Categories */}
              <div className="flex flex-wrap gap-2 mb-4">
                {post.categories.map((cat) => (
                  <Link key={cat.id} href={`/blog?category=${cat.slug}`}>
                    <span className="text-xs font-semibold text-[var(--accent)] uppercase tracking-wider hover:underline">
                      {cat.name}
                    </span>
                  </Link>
                ))}
              </div>

              <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight leading-tight text-[var(--ink)] mb-6">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="text-xl text-[var(--ink-muted)] leading-relaxed mb-6">
                  {post.excerpt}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--ink-faint)] pb-8 border-b border-[var(--border)]">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} />
                  {post.publishedAt && formatDate(post.publishedAt)}
                </span>
                {post.readingTime && (
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} />
                    {post.readingTime} min read
                  </span>
                )}
                <LikeButton postId={post.id} initialLikes={post._count.likes} />
                {/* Tags inline */}
                <div className="flex flex-wrap gap-1.5 ml-auto">
                  {post.tags.map((tag) => (
                    <Link key={tag.id} href={`/blog?tag=${tag.slug}`}>
                      <span className="tag-pill">#{tag.name}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </header>

            {/* Post body */}
            <div
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: contentWithIds }}
            />

            {/* Previous / Next */}
            {(prev || next) && (
              <nav className="mt-16 pt-10 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-2 gap-4">
                {prev ? (
                  <Link
                    href={`/blog/${prev.slug}`}
                    className="group flex flex-col gap-1 p-5 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors"
                  >
                    <span className="flex items-center gap-1 text-xs text-[var(--ink-faint)] uppercase tracking-wider">
                      <ChevronLeft size={12} /> Previous
                    </span>
                    <span className="font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                      {prev.title}
                    </span>
                  </Link>
                ) : <div />}
                {next ? (
                  <Link
                    href={`/blog/${next.slug}`}
                    className="group flex flex-col gap-1 p-5 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-right"
                  >
                    <span className="flex items-center justify-end gap-1 text-xs text-[var(--ink-faint)] uppercase tracking-wider">
                      Next <ChevronRight size={12} />
                    </span>
                    <span className="font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors line-clamp-2">
                      {next.title}
                    </span>
                  </Link>
                ) : <div />}
              </nav>
            )}

            {/* Comments */}
            <Comments postId={post.id} initialComments={post.comments} />
          </article>

          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 space-y-8">
              {toc.length > 0 && (
                <div className="p-5 rounded-xl border border-[var(--border)]">
                  <TableOfContents items={toc} />
                </div>
              )}
              {/* Author card */}
              <div className="p-5 rounded-xl border border-[var(--border)]">
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)] mb-3">
                  Written by
                </p>
                <div className="flex items-center gap-2.5">
                  {post.author.image && (
                    <Image
                      src={post.author.image}
                      alt={post.author.name ?? ""}
                      width={36}
                      height={36}
                      className="rounded-full"
                    />
                  )}
                  <div>
                    <p className="font-medium text-sm text-[var(--ink)]">{post.author.name}</p>
                    {post.author.bio && (
                      <p className="text-xs text-[var(--ink-faint)] line-clamp-2 mt-0.5">
                        {post.author.bio}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
