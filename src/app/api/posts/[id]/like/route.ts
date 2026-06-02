import { createHash, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const LIKE_VISITOR_COOKIE = "folio_like_visitor";

function hashVisitorId(visitorId: string) {
  return createHash("sha256").update(visitorId).digest("hex");
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: postId } = await params;

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });

  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const visitorId = req.cookies.get(LIKE_VISITOR_COOKIE)?.value ?? randomUUID();
  const ipHash = hashVisitorId(visitorId);

  await prisma.postLike.upsert({
    where: {
      postId_ipHash: {
        postId,
        ipHash,
      },
    },
    update: {},
    create: {
      postId,
      ipHash,
    },
  });

  const count = await prisma.postLike.count({
    where: { postId },
  });

  const res = NextResponse.json({ count });

  res.cookies.set(LIKE_VISITOR_COOKIE, visitorId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });

  return res;
}
