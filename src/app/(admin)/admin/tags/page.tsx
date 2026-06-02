import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { TagForm } from "@/components/admin/TagForm";
import { DeleteItemButton } from "@/components/admin/DeleteItemButton";

export const metadata: Metadata = { title: "Tags — Admin" };

export default async function TagsPage() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });

  return (
    <div className="max-w-[700px]">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-6">Tags</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-muted)] mb-4">Add tag</h2>
          <TagForm />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-muted)] mb-4">Existing ({tags.length})</h2>
          {tags.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)]">No tags yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div key={tag.id} className="flex items-center gap-1.5 tag-pill">
                  <span>#{tag.name}</span>
                  <span className="text-[var(--ink-faint)]">({tag._count.posts})</span>
                  <DeleteItemButton id={tag.id} endpoint="/api/tags" label={tag.name} small />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
