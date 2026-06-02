import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const { title, slug, excerpt, content, coverImage, status, featured, readingTime,
          categoryIds = [], tagIds = [], publishedAt } = body;

  if (!title || !slug) return NextResponse.json({ error: "Title and slug required" }, { status: 400 });

  const existing = await prisma.post.findUnique({ where: { slug } });
  if (existing) return NextResponse.json({ message: "Slug already exists" }, { status: 409 });

  const post = await prisma.post.create({
    data: {
      title, slug, excerpt, content: content ?? "",
      coverImage, status: status ?? "DRAFT",
      featured: featured ?? false,
      readingTime, authorId: (session!.user as any).id,
      publishedAt: status === "PUBLISHED" ? (publishedAt ? new Date(publishedAt) : new Date()) : null,
      categories: { connect: categoryIds.map((id: string) => ({ id })) },
      tags: { connect: tagIds.map((id: string) => ({ id })) },
    },
  });

  return NextResponse.json(post, { status: 201 });
}
