import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PostEditor } from "@/components/admin/PostEditor";

export const metadata: Metadata = { title: "New Post — Admin" };

export default async function NewPostPage() {
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-6">New post</h1>
      <PostEditor allCategories={categories} allTags={tags} />
    </div>
  );
}
