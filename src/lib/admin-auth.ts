import { NextRequest, NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { validateSession } from "./auth";

const ADMIN_SESSION_COOKIE_NAME = "admin_session_id";

function extractAdminSessionTokenFromCookies(cookieStore: any) {
  const adminCookie = cookieStore.get(ADMIN_SESSION_COOKIE_NAME);
  return adminCookie?.value;
}

/**
 * Server-side function to check if user is super_admin and has admin session
 * Use this in Server Components and Server Actions
 * Redirects to /admin/login if not authenticated
 */
export async function requireSuperAdmin() {
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const adminSessionToken = extractAdminSessionTokenFromCookies(cookieStore);
  
  if (!adminSessionToken) {
    redirect("/admin/login?returnUrl=/admin");
  }

  const session = await validateSession(adminSessionToken);
  
  if (!session || !session.user) {
    redirect("/admin/login?returnUrl=/admin");
  }

  if (session.user.role !== "super_admin") {
    redirect("/admin/login?returnUrl=/admin");
  }

  return {
    user: session.user,
    session,
  };
}

/**
 * Helper to get current pathname for redirect (used in client components)
 */
export function getAdminLoginUrl(returnUrl?: string) {
  const url = returnUrl || "/admin";
  return `/admin/login?returnUrl=${encodeURIComponent(url)}`;
}

function extractAdminSessionToken(req: NextRequest) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${ADMIN_SESSION_COOKIE_NAME}=`)) {
      return cookie.split("=")[1];
    }
  }
  return undefined;
}

/**
 * Server-side function to check if user is super_admin (for API routes)
 * Returns response object if unauthorized
 * Checks for admin_session_id cookie
 */
export async function requireSuperAdminApi(req: NextRequest) {
  const token = extractAdminSessionToken(req);
  
  if (!token) {
    return {
      ok: false as const,
      res: NextResponse.json(
        { success: false, error: { code: "AUTH_401", message: "Unauthorized - Admin session required" } },
        { status: 401 }
      ),
    };
  }

  const session = await validateSession(token);
  
  if (!session || !session.user) {
    return {
      ok: false as const,
      res: NextResponse.json(
        { success: false, error: { code: "AUTH_401", message: "Unauthorized" } },
        { status: 401 }
      ),
    };
  }

  if (session.user.role !== "super_admin") {
    return {
      ok: false as const,
      res: NextResponse.json(
        { success: false, error: { code: "AUTH_403", message: "Forbidden - Super Admin Only" } },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true as const,
    user: session.user,
    session,
  };
}






