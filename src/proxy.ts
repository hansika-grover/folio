import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

type SessionUserWithRole = {
  role?: string | null;
};

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const user = req.auth?.user as SessionUserWithRole | undefined;

    if (user?.role !== "ADMIN") {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
