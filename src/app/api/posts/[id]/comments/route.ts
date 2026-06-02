import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  const { id: postId } = await params;

  const body = await req.json();

  const content = body.content?.trim();
  const name = body.name?.trim();
  const email = body.email?.trim();

  if (!content) {
    return NextResponse.json(
      { error: "Content required" },
      { status: 400 }
    );
  }

  const comment = await prisma.comment.create({
    data: {
      content,
      postId,
      approved: false,

      ...(session?.user
        ? {
            authorId: (session.user as any).id,
          }
        : {
            guestName: name || "Anonymous",
            guestEmail: email || null,
          }),
    },

    include: {
      author: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  });

  return NextResponse.json(comment, { status: 201 });
}