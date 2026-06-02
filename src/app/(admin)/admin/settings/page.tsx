import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings — Admin" };

export default async function SettingsPage() {
  const session = await auth();
  const user = await prisma.user.findUnique({
    where: { email: session?.user?.email! },
    select: { id: true, name: true, email: true, bio: true, image: true, website: true, twitter: true, github: true },
  });

  return (
    <div className="max-w-[600px]">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-6">Settings</h1>
      {user && <SettingsForm user={user} />}
    </div>
  );
}
