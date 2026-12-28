import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

type Role = "buyer" | "seller" | "admin";

interface SessionUser {
  role?: string;
  status?: string;
}

interface SessionPayload {
  user?: SessionUser;
  session?: { expiresAt?: string | Date };
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL?.trim() || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/i, "")
  .replace(/\/+$/, "");
const SESSION_TIMEOUT_MS = 8000;

const ALL_ROLES: Role[] = ["buyer", "seller", "admin"];

const ROUTE_ROLES: Array<{ prefix: string; roles: Role[] }> = [
  { prefix: "/admin", roles: ["admin"] },
  { prefix: "/seller", roles: ["seller"] },
  { prefix: "/dashboard", roles: ["buyer"] },
  { prefix: "/cart", roles: ["buyer"] },
  { prefix: "/checkout", roles: ["buyer"] },
  { prefix: "/profile", roles: ALL_ROLES },
];

function getRequiredRoles(pathname: string): Role[] | null {
  const match = ROUTE_ROLES.find(
    (rule) => pathname === rule.prefix || pathname.startsWith(`${rule.prefix}/`),
  );
  return match ? match.roles : null;
}

function clearAuthCookies(request: NextRequest, response: NextResponse) {
  const isHttps = request.nextUrl.protocol === "https:";

  for (const cookie of request.cookies.getAll()) {
    if (!cookie.name.includes("better-auth")) continue;

    const needsSecurePrefix =
      cookie.name.startsWith("__Secure-") || cookie.name.startsWith("__Host-");

    response.cookies.set({
      name: cookie.name,
      value: "",
      path: "/",
      expires: new Date(0),
      maxAge: 0,
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps || needsSecurePrefix,
    });
  }
  return response;
}

async function fetchSession(request: NextRequest): Promise<SessionPayload | null> {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;

  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      method: "GET",
      headers: {
        cookie: cookieHeader,
        accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(SESSION_TIMEOUT_MS),
    });

    if (!response.ok) return null;
    const data = (await response.json().catch(() => null)) as SessionPayload | null;
    if (!data?.user || !data?.session) return null;

    if (data.session.expiresAt) {
      const expiresAt = new Date(data.session.expiresAt).getTime();
      if (Number.isNaN(expiresAt) || expiresAt <= Date.now()) {
        return null;
      }
    }

    return data;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiredRoles = getRequiredRoles(pathname);
  if (!requiredRoles) return NextResponse.next();

  const hasSessionCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.includes("better-auth.session_token"));
  const hadAnyCookie = Boolean(request.headers.get("cookie"));

  const session = await fetchSession(request);
  const currentPath = `${pathname}${search}`;

  if (!session?.user || !session?.session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", currentPath);
    if (hasSessionCookie || hadAnyCookie) {
      loginUrl.searchParams.set("expired", "1");
    }
    return clearAuthCookies(request, NextResponse.redirect(loginUrl));
  }

  if (session.user.status === "blocked") {
    const unauthorizedUrl = new URL("/unauthorized", request.url);
    unauthorizedUrl.searchParams.set("reason", "blocked");
    return clearAuthCookies(request, NextResponse.redirect(unauthorizedUrl));
  }

  const role = (session.user.role ?? "buyer").toLowerCase() as Role;
  if (!requiredRoles.includes(role)) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/seller/:path*",
    "/admin/:path*",
    "/profile/:path*",
    "/cart/:path*",
    "/checkout/:path*",
  ],
};
