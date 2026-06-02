import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Globe, Mail } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "About",
  description: "About the author.",
};

export default async function AboutPage() {
  const author = await prisma.user.findFirst({
    where: { role: "ADMIN" },
    select: {
      name: true,
      bio: true,
      image: true,
      website: true,
      github: true,
      email: true,
    },
  });

  const postCount = await prisma.post.count({
    where: {
      status: "PUBLISHED",
    },
  });

  return (
    <div className="layout-wrap py-16 md:py-24 page-enter">
      <div className="max-w-[680px]">
        <div className="flex items-start gap-6 mb-12">
          {author?.image ? (
            <Image
              src={author.image}
              alt={author.name ?? "Author"}
              width={80}
              height={80}
              className="rounded-full flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-2xl font-bold text-[var(--accent)] flex-shrink-0">
              {(author?.name ?? "A")[0]}
            </div>
          )}

          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink)] mb-2">
              {author?.name ?? "The Author"}
            </h1>

            <p className="text-[var(--ink-faint)] text-sm">
              {postCount} {postCount === 1 ? "post" : "posts"} published
            </p>

            <div className="flex gap-3 mt-4">
              {author?.website && (
                <a
                  href={author.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                  aria-label="Website"
                >
                  <Globe size={18} />
                </a>
              )}

              {author?.email && (
                <a
                  href={`mailto:${author.email}`}
                  className="text-[var(--ink-faint)] hover:text-[var(--accent)] transition-colors"
                  aria-label="Email"
                >
                  <Mail size={18} />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="prose prose-lg dark:prose-invert max-w-none">
          {author?.bio ? (
            <p>{author.bio}</p>
          ) : (
            <>
              <p>
                I write about software, systems, design, programming, and the
                process of building thoughtful digital products.
              </p>

              <p>
                This blog is a place to share ideas, document lessons learned,
                and write about things worth remembering.
              </p>
            </>
          )}
        </div>

        <hr className="divider" />

        <div className="flex gap-4">
          <Link href="/blog" className="btn btn-primary">
            Read the writing
          </Link>

          {author?.email && (
            <a
              href={`mailto:${author.email}`}
              className="btn btn-ghost"
            >
              Get in touch
            </a>
          )}
        </div>
      </div>
    </div>
  );
}