import Link from "next/link";
import Image from "next/image";
import { Clock, Calendar } from "lucide-react";
import { formatDateShort, truncate } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface PostCardProps {
  post: {
    title: string;
    slug: string;
    excerpt?: string | null;
    coverImage?: string | null;
    publishedAt?: Date | null;
    readingTime?: number | null;
    tags: { name: string; slug: string }[];
    categories: { name: string; slug: string; color?: string | null }[];
    author: { name?: string | null };
  };
  featured?: boolean;
  compact?: boolean;
}

export function PostCard({ post, featured = false, compact = false }: PostCardProps) {
  const primaryCategory = post.categories[0];
  const primaryTag = post.tags[0];

  if (compact) {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className={cn(
          "group flex gap-4 py-5",
          "border-b border-[var(--border)] last:border-0",
          "hover:bg-[var(--surface-raised)] -mx-4 px-4 rounded-lg",
          "transition-colors duration-150"
        )}
      >
        <div className="flex-1 min-w-0">
          {primaryCategory && (
            <span className="text-xs font-medium text-[var(--accent)] uppercase tracking-wider mb-1.5 block">
              {primaryCategory.name}
            </span>
          )}
          <h3 className="font-semibold text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors text-base leading-snug mb-1.5 line-clamp-2">
            {post.title}
          </h3>
          <div className="flex items-center gap-3 text-xs text-[var(--ink-faint)]">
            {post.publishedAt && (
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                {formatDateShort(post.publishedAt)}
              </span>
            )}
            {post.readingTime && (
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {post.readingTime} min
              </span>
            )}
          </div>
        </div>
        {post.coverImage && (
          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-[var(--surface-raised)]">
            <Image
              src={post.coverImage}
              alt={post.title}
              width={64}
              height={64}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </Link>
    );
  }

  if (featured) {
    return (
      <article className="group">
        <Link href={`/blog/${post.slug}`} className="block">
          {post.coverImage && (
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[var(--surface-raised)] mb-5">
              <Image
                src={post.coverImage}
                alt={post.title}
                width={800}
                height={450}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                priority
              />
            </div>
          )}
          <div>
            {primaryCategory && (
              <span className="text-xs font-semibold text-[var(--accent)] uppercase tracking-wider mb-2 block">
                {primaryCategory.name}
              </span>
            )}
            <h2 className={cn(
              "font-bold leading-tight mb-3 group-hover:text-[var(--accent)] transition-colors",
              "text-2xl md:text-3xl text-[var(--ink)] tracking-tight"
            )}>
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="text-[var(--ink-muted)] text-base leading-relaxed mb-4 line-clamp-3">
                {truncate(post.excerpt, 200)}
              </p>
            )}
            <div className="flex items-center gap-4 text-sm text-[var(--ink-faint)]">
              {post.publishedAt && (
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  {formatDateShort(post.publishedAt)}
                </span>
              )}
              {post.readingTime && (
                <span className="flex items-center gap-1.5">
                  <Clock size={13} />
                  {post.readingTime} min read
                </span>
              )}
            </div>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group card hover-lift">
      <Link href={`/blog/${post.slug}`} className="block">
        {post.coverImage && (
          <div className="aspect-[16/9] overflow-hidden bg-[var(--surface-raised)]">
            <Image
              src={post.coverImage}
              alt={post.title}
              width={400}
              height={225}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
        )}
        <div className="p-5">
          {primaryCategory && (
            <span className="text-xs font-semibold text-[var(--accent)] uppercase tracking-wider mb-2 block">
              {primaryCategory.name}
            </span>
          )}
          <h2 className="font-bold text-lg leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors mb-2 line-clamp-2">
            {post.title}
          </h2>
          {post.excerpt && (
            <p className="text-[var(--ink-muted)] text-sm leading-relaxed mb-4 line-clamp-2">
              {truncate(post.excerpt, 120)}
            </p>
          )}
          <div className="flex items-center flex-wrap gap-2">
            {post.tags.slice(0, 2).map((tag) => (
              <span key={tag.slug} className="tag-pill text-xs">
                {tag.name}
              </span>
            ))}
            <div className="flex-1" />
            {post.readingTime && (
              <span className="text-xs text-[var(--ink-faint)] flex items-center gap-1">
                <Clock size={11} />
                {post.readingTime} min
              </span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}
