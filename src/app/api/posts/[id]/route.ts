import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id } = await params;
  const body = await req.json();
  const { title, slug, excerpt, content, coverImage, status, featured,
          readingTime, categoryIds = [], tagIds = [], publishedAt } = body;

  const current = await prisma.post.findUnique({ where: { id } });
  if (!current) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const post = await prisma.post.update({
    where: { id },
    data: {
      title, slug, excerpt, content, coverImage, status, featured, readingTime,
      publishedAt: status === "PUBLISHED"
        ? (current.publishedAt ?? (publishedAt ? new Date(publishedAt) : new Date()))
        : current.publishedAt,
      categories: { set: categoryIds.map((id: string) => ({ id })) },
      tags: { set: tagIds.map((id: string) => ({ id })) },
    },
  });

  return NextResponse.json(post);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  await prisma.post.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
