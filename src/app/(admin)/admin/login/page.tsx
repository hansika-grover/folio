import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in - Folio" };

export default async function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--surface)] px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] mb-1">
            Folio
          </h1>
          <p className="text-[var(--ink-muted)] text-sm">
            Sign in to your dashboard
          </p>
        </div>
        <div className="card p-6">
          <LoginForm />
        </div>
        <p className="text-center mt-6 text-sm text-[var(--ink-faint)]">
          Visitors do not need an account to read or comment.
        </p>
      </div>
    </div>
  );
}
