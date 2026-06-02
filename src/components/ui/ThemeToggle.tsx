"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";

const themes = [
  { id: "light", icon: Sun, label: "Light" },
  { id: "dark", icon: Moon, label: "Dark" },
  { id: "system", icon: Monitor, label: "System" },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="w-8 h-8" />;

  const current = themes.find((t) => t.id === theme) ?? themes[1];
  const Icon = current.icon;

  return (
    <div className="relative group">
      <button
        aria-label="Toggle theme"
        className={cn(
          "flex items-center justify-center w-8 h-8 rounded-md",
          "text-[var(--ink-muted)] hover:text-[var(--ink)]",
          "hover:bg-[var(--surface-raised)]",
          "transition-all duration-150"
        )}
      >
        <Icon size={16} />
      </button>

      {/* Dropdown */}
      <div className={cn(
        "absolute right-0 top-full mt-1 w-36",
        "bg-[var(--surface)] border border-[var(--border)]",
        "rounded-lg shadow-lg overflow-hidden",
        "opacity-0 scale-95 pointer-events-none",
        "group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto",
        "transition-all duration-150 origin-top-right z-50"
      )}>
        {themes.map(({ id, icon: ThemeIcon, label }) => (
          <button
            key={id}
            onClick={() => setTheme(id)}
            className={cn(
              "flex items-center gap-2.5 w-full px-3 py-2 text-sm",
              "transition-colors duration-100",
              theme === id
                ? "text-[var(--accent)] bg-[var(--accent-subtle)]"
                : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-raised)]"
            )}
          >
            <ThemeIcon size={14} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
