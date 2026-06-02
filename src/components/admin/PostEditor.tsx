"use client";

import { useState, useTransition, useCallback } from "react";
import { useRouter } from "next/navigation";
import { RichEditor } from "./RichEditor";
import { Save, Eye, Globe, EyeOff, Upload, X, Tag, FolderOpen, Plus, Image as ImageIcon } from "lucide-react";
import { cn, createSlug, getReadingTime, htmlToText } from "@/lib/utils";
import Image from "next/image";

interface Category { id: string; name: string; slug: string; }
interface Tag { id: string; name: string; slug: string; }

interface PostEditorProps {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt?: string | null;
    content: string;
    coverImage?: string | null;
    status: string;
    featured: boolean;
    categories: Category[];
    tags: Tag[];
  };
  allCategories: Category[];
  allTags: Tag[];
}

export function PostEditor({ post, allCategories, allTags }: PostEditorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    (post?.status as any) ?? "DRAFT"
  );
  const [featured, setFeatured] = useState(post?.featured ?? false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    post?.categories.map((c) => c.id) ?? []
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    post?.tags.map((t) => t.id) ?? []
  );
  const [newTag, setNewTag] = useState("");
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [slugEdited, setSlugEdited] = useState(!!post?.slug);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited || !post) {
      setSlug(createSlug(val));
    }
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const toggleTag = (id: string) => {
    setSelectedTags((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const handleSave = (publishStatus?: "DRAFT" | "PUBLISHED") => {
    const saveStatus = publishStatus ?? status;
    setError("");

    if (!title.trim()) { setError("Title is required."); return; }
    if (!slug.trim()) { setError("Slug is required."); return; }

    startTransition(async () => {
      const readingTime = getReadingTime(htmlToText(content));
      const autoExcerpt = excerpt || htmlToText(content).slice(0, 200);

      const body = {
        title, slug, excerpt: autoExcerpt, content,
        coverImage: coverImage || null,
        status: saveStatus,
        featured,
        readingTime,
        categoryIds: selectedCategories,
        tagIds: selectedTags,
        publishedAt: saveStatus === "PUBLISHED" ? new Date().toISOString() : undefined,
      };

      const url = post ? `/api/posts/${post.id}` : "/api/posts";
      const method = post ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setError(err.message ?? "Failed to save post.");
        return;
      }

      const saved = await res.json();
      setLastSaved(new Date());
      setStatus(saveStatus);

      if (!post) router.push(`/admin/posts/${saved.id}/edit`);
      else router.refresh();
    });
  };

  const handleAddNewTag = async () => {
    if (!newTag.trim()) return;
    const res = await fetch("/api/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newTag.trim() }),
    });
    if (res.ok) {
      const tag = await res.json();
      setSelectedTags((prev) => [...prev, tag.id]);
      setNewTag("");
      router.refresh();
    }
  };

  return (
    <div className="max-w-[1100px]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Post title…"
            className="w-full text-2xl font-bold bg-transparent border-0 outline-none text-[var(--ink)] placeholder:text-[var(--ink-faint)] p-0"
          />
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-[var(--ink-faint)]">slug:</span>
            <input
              type="text"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); setSlugEdited(true); }}
              className="text-xs text-[var(--accent)] bg-transparent border-0 outline-none font-mono flex-1"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {lastSaved && (
            <span className="text-xs text-[var(--ink-faint)] hidden md:block">
              Saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          )}
          <button
            type="button"
            onClick={() => handleSave("DRAFT")}
            disabled={isPending}
            className="btn btn-ghost"
          >
            <Save size={14} /> {isPending ? "Saving…" : "Save draft"}
          </button>
          <button
            type="button"
            onClick={() => handleSave(status === "PUBLISHED" ? "PUBLISHED" : "PUBLISHED")}
            disabled={isPending}
            className="btn btn-primary"
          >
            <Globe size={14} />
            {status === "PUBLISHED" ? "Update" : "Publish"}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Main grid */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-6">
        {/* Editor */}
        <div className="space-y-4">
          <RichEditor content={content} onChange={setContent} />
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          {/* Publish settings */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">
              Publish
            </h3>
            <div>
              <label className="block text-sm font-medium text-[var(--ink-muted)] mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="input text-sm"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="featured"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-[var(--border)] accent-[var(--accent)]"
              />
              <label htmlFor="featured" className="text-sm text-[var(--ink-muted)]">
                Featured post
              </label>
            </div>
          </div>

          {/* Cover image */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">
              Cover image
            </h3>
            {coverImage ? (
              <div className="relative rounded-lg overflow-hidden aspect-video bg-[var(--surface-raised)]">
                <Image src={coverImage} alt="Cover" fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => setCoverImage("")}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            ) : (
              <div className="aspect-video rounded-lg border border-dashed border-[var(--border)] flex items-center justify-center bg-[var(--surface-raised)]">
                <ImageIcon size={24} className="text-[var(--ink-faint)]" />
              </div>
            )}
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="Image URL…"
              className="input text-sm"
            />
          </div>

          {/* Excerpt */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)]">
              Excerpt
            </h3>
            <textarea
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short description (auto-generated if blank)…"
              rows={3}
              className="input resize-none text-sm"
              maxLength={300}
            />
            <p className="text-xs text-[var(--ink-faint)] text-right">{excerpt.length}/300</p>
          </div>

          {/* Categories */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)] flex items-center gap-1.5">
              <FolderOpen size={12} /> Categories
            </h3>
            {allCategories.length === 0 ? (
              <p className="text-xs text-[var(--ink-faint)]">No categories yet.</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {allCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCategory(cat.id)}
                    className={cn(
                      "tag-pill",
                      selectedCategories.includes(cat.id)
                        ? "!bg-[var(--accent)] !text-white !border-[var(--accent)]"
                        : ""
                    )}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="card p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--ink-faint)] flex items-center gap-1.5">
              <Tag size={12} /> Tags
            </h3>
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {allTags.map((tag) => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={cn(
                      "tag-pill",
                      selectedTags.includes(tag.id)
                        ? "!bg-[var(--accent)] !text-white !border-[var(--accent)]"
                        : ""
                    )}
                  >
                    #{tag.name}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddNewTag(); }}}
                placeholder="New tag…"
                className="input text-sm flex-1"
              />
              <button type="button" onClick={handleAddNewTag} className="btn btn-ghost px-2.5">
                <Plus size={14} />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
