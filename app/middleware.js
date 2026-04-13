import { NextResponse } from "next/server";

export function middleware(req) {
  const role = req.cookies.get("role")?.value;

  const url = req.nextUrl.clone();

  // Proteksi halaman admin
  if (url.pathname.startsWith("/admin")) {
    if (role !== "admin") {
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  // Proteksi halaman user
  if (url.pathname.startsWith("/user")) {
    if (role !== "user" && role !== "admin") {
      url.pathname = "/unauthorized";
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/user/:path*"
  ]
};
