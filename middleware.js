import { NextResponse } from "next/server";

const roles = ["admin", "staff", "victim", "provider"];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/" ||
    pathname === "/restricted" ||
    pathname.includes("/login") ||
    pathname.includes("/register") ||
    pathname.startsWith("/api/") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const session = request.cookies.get("session")?.value;

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  let user;
  try {
    user = JSON.parse(session);
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const role = (user.role || "").toLowerCase();
  const pathRole = pathname.split("/")[1]?.toLowerCase();

  if (roles.includes(pathRole) && role !== pathRole) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const status = user.status || "";

  const isRestricted =
    role !== "admin" &&
    (
      (role === "staff" && status === "Inactive") ||
      (
        ["victim", "provider"].includes(role) &&
        ["Pending", "Inactive", "Rejected"].includes(status)
      )
    );

  if (isRestricted) {
    const allowedPages = [
      `/${role}/dashboard`,
      `/${role}/profile`
    ];

    if (!allowedPages.includes(pathname)) {
      return NextResponse.redirect(
        new URL("/restricted", request.url)
      );
    }
  }

  return NextResponse.next();
}