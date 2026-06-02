"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Search, Menu, X, LayoutDashboard, LogIn } from "lucide-react";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const navLinks = [
  { href: "/blog", label: "Writing" },
  { href: "/about", label: "About" },
];

type SessionUserWithRole = {
  role?: string | null;
};

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const isAdmin = (session?.user as SessionUserWithRole | undefined)?.role === "ADMIN";

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-40",
          "transition-all duration-200",
          scrolled
            ? "bg-[var(--surface)]/90 backdrop-blur-md border-b border-[var(--border)]"
            : "bg-transparent"
        )}
      >
        <div className="layout-wrap">
          <nav className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link
              href="/"
              className={cn(
                "font-semibold text-base tracking-tight",
                "text-[var(--ink)] hover:text-[var(--ink-muted)]",
                "transition-colors duration-150"
              )}
            >
              Folio
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-sm",
                    "transition-colors duration-150",
                    pathname === href || pathname.startsWith(href + "/")
                      ? "text-[var(--ink)] bg-[var(--surface-raised)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-raised)]"
                  )}
                >
                  {label}
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <Link
                href="/search"
                aria-label="Search"
                className={cn(
                  "flex items-center justify-center w-8 h-8 rounded-md",
                  "text-[var(--ink-muted)] hover:text-[var(--ink)]",
                  "hover:bg-[var(--surface-raised)]",
                  "transition-all duration-150"
                )}
              >
                <Search size={16} />
              </Link>

              <ThemeToggle />

              {isAdmin && (
                <Link
                  href="/admin"
                  className={cn(
                    "hidden md:flex items-center gap-1.5",
                    "ml-2 px-3 py-1.5 rounded-md text-sm font-medium",
                    "bg-[var(--accent)] text-white",
                    "hover:bg-[var(--accent-hover)]",
                    "transition-colors duration-150"
                  )}
                >
                  <LayoutDashboard size={14} />
                  Dashboard
                </Link>
              )}

              {!isAdmin && (
                <Link
                  href="/admin/login"
                  className={cn(
                    "hidden md:flex items-center gap-1.5",
                    "ml-2 px-3 py-1.5 rounded-md text-sm font-medium",
                    "text-[var(--ink-muted)] hover:text-[var(--ink)]",
                    "hover:bg-[var(--surface-raised)]",
                    "transition-colors duration-150"
                  )}
                >
                  <LogIn size={14} />
                  Admin Login
                </Link>
              )}

              {/* Mobile menu button */}
              <button
                className={cn(
                  "md:hidden flex items-center justify-center w-8 h-8 rounded-md",
                  "text-[var(--ink-muted)] hover:text-[var(--ink)]",
                  "hover:bg-[var(--surface-raised)]",
                  "transition-all duration-150"
                )}
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                {mobileOpen ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          className={cn(
            "fixed inset-0 z-30 md:hidden",
            "bg-[var(--surface)] pt-14",
            "animate-fade-in"
          )}
        >
          <div className="layout-wrap py-6 flex flex-col gap-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "px-3 py-3 rounded-md text-base font-medium",
                  "transition-colors duration-150",
                  pathname === href
                    ? "text-[var(--ink)] bg-[var(--surface-raised)]"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                )}
              >
                {label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-md text-base font-medium text-[var(--accent)]"
              >
                Dashboard
              </Link>
            )}
            {!isAdmin && (
              <Link
                href="/admin/login"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-3 rounded-md text-base font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
              >
                Admin Login
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Spacer */}
      <div className="h-14" />
    </>
  );
}
