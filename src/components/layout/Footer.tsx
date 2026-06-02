import Link from "next/link";
import { Rss } from "lucide-react";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-[var(--border)] mt-24">
      <div className="layout-wrap py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6 text-sm text-[var(--ink-faint)]">
            <Link href="/" className="font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors">
              Folio
            </Link>
            <Link href="/blog" className="hover:text-[var(--ink-muted)] transition-colors">Writing</Link>
            <Link href="/about" className="hover:text-[var(--ink-muted)] transition-colors">About</Link>
            <Link href="/rss.xml" className="hover:text-[var(--ink-muted)] transition-colors flex items-center gap-1">
              <Rss size={13} /> RSS
            </Link>
          </div>
          <p className="text-sm text-[var(--ink-faint)]">
            © {year} Folio. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
