"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Save, Check } from "lucide-react";

interface User {
  id: string; name?: string | null; email: string; bio?: string | null;
  image?: string | null; website?: string | null; twitter?: string | null; github?: string | null;
}

export function SettingsForm({ user }: { user: User }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: user.name ?? "", bio: user.bio ?? "", image: user.image ?? "",
    website: user.website ?? "", twitter: user.twitter ?? "", github: user.github ?? "",
  });

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await fetch(`/api/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    });
  };

  const fields = [
    { key: "name" as const, label: "Display name", type: "text", placeholder: "Your name" },
    { key: "image" as const, label: "Avatar URL", type: "url", placeholder: "https://…" },
    { key: "website" as const, label: "Website", type: "url", placeholder: "https://yoursite.com" },
    { key: "twitter" as const, label: "Twitter handle", type: "text", placeholder: "username" },
    { key: "github" as const, label: "GitHub handle", type: "text", placeholder: "username" },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {fields.map(({ key, label, type, placeholder }) => (
        <div key={key}>
          <label className="block text-sm font-medium text-[var(--ink-muted)] mb-1.5">{label}</label>
          <input type={type} value={form[key]} onChange={update(key)} placeholder={placeholder} className="input" />
        </div>
      ))}
      <div>
        <label className="block text-sm font-medium text-[var(--ink-muted)] mb-1.5">Bio</label>
        <textarea value={form.bio} onChange={update("bio")} rows={4} placeholder="A few sentences about you…" className="input resize-none" />
      </div>
      <button type="submit" disabled={isPending} className="btn btn-primary">
        {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> {isPending ? "Saving…" : "Save changes"}</>}
      </button>
    </form>
  );
}
