import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { DeleteItemButton } from "@/components/admin/DeleteItemButton";

export const metadata: Metadata = { title: "Categories — Admin" };

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });

  return (
    <div className="max-w-[700px]">
      <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-6">Categories</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-muted)] mb-4">Add category</h2>
          <CategoryForm />
        </div>
        <div>
          <h2 className="text-sm font-semibold text-[var(--ink-muted)] mb-4">
            Existing ({categories.length})
          </h2>
          {categories.length === 0 ? (
            <p className="text-sm text-[var(--ink-faint)]">No categories yet.</p>
          ) : (
            <div className="space-y-2">
              {categories.map((cat) => (
                <div key={cat.id} className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]">
                  <div>
                    <span className="font-medium text-sm text-[var(--ink)]">{cat.name}</span>
                    <span className="ml-2 text-xs text-[var(--ink-faint)]">{cat._count.posts} posts</span>
                  </div>
                  <DeleteItemButton id={cat.id} endpoint="/api/categories" label={cat.name} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
