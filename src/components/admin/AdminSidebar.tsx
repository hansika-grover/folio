"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import Image from "next/image";
import {
  LayoutDashboard, FileText, Tag, FolderOpen,
  MessageSquare, Settings, LogOut, Globe, Menu, X
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/posts", label: "Posts", icon: FileText },
  { href: "/admin/categories", label: "Categories", icon: FolderOpen },
  { href: "/admin/tags", label: "Tags", icon: Tag },
  { href: "/admin/comments", label: "Comments", icon: MessageSquare },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  user?: {
    name?: string;
    email?: string;
    image?: string;
  };
}

export function AdminSidebar({ user }: AdminSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-[var(--border)] flex-shrink-0">
        <Link href="/" className="font-semibold text-base tracking-tight text-[var(--ink)]">
          Folio
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Link
            href="/"
            className="flex items-center justify-center w-8 h-8 rounded-md text-[var(--ink-faint)] hover:text-[var(--ink)] hover:bg-[var(--surface-raised)] transition-all"
            aria-label="View site"
          >
            <Globe size={14} />
          </Link>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-0.5 px-3">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium",
                    "transition-colors duration-100",
                    active
                      ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-raised)]"
                  )}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-[var(--border)] flex-shrink-0">
        <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
          {user?.image ? (
            <Image src={user.image} alt={user.name ?? ""} width={28} height={28} className="rounded-full" />
          ) : (
            <div className="w-7 h-7 rounded-full bg-[var(--accent-subtle)] flex items-center justify-center text-xs font-semibold text-[var(--accent)]">
              {(user?.name ?? "A")[0].toUpperCase()}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--ink)] truncate">{user?.name}</p>
            <p className="text-xs text-[var(--ink-faint)] truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm text-[var(--ink-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] z-30">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 z-40 bg-[var(--surface)] border-b border-[var(--border)] flex items-center justify-between px-4">
        <Link href="/" className="font-semibold text-base">Folio</Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex items-center justify-center w-8 h-8 rounded-md text-[var(--ink-muted)]"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {mobileOpen && (
        <aside className="md:hidden fixed inset-0 z-30 top-14 bg-[var(--surface)] border-r border-[var(--border)] w-64 flex flex-col">
          <SidebarContent />
        </aside>
      )}
      {/* Spacer for mobile */}
      <div className="md:hidden h-14" />
    </>
  );
}
