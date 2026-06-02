import { NextRequest, NextResponse } from "next/server";
import { auth, isAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!isAdmin(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const { name, bio, image, website, twitter, github } = await req.json();
  const user = await prisma.user.update({
    where: { id }, data: { name, bio, image, website, twitter, github },
  });
  return NextResponse.json(user);
}
