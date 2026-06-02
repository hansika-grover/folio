import { redirect } from "next/navigation";
import { auth, isAdmin } from "@/lib/auth";

export default async function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
