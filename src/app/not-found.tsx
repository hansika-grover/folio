import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface)]">
      <div className="text-center px-4">
        <p className="text-7xl font-bold text-[var(--border-strong)] mb-4 tracking-tight">404</p>
        <h1 className="text-2xl font-bold text-[var(--ink)] mb-2">Page not found</h1>
        <p className="text-[var(--ink-muted)] mb-8 max-w-sm">
          The page you're looking for doesn't exist or may have been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            <Home size={15} /> Go home
          </Link>
          <Link href="/blog" className="btn btn-ghost">
            Browse writing
          </Link>
        </div>
      </div>
    </div>
  );
}
