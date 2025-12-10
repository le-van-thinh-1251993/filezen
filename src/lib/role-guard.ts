import { NextRequest, NextResponse } from "next/server";
import { extractSessionToken, validateSession } from "@/lib/auth";

export async function requireSession(req: NextRequest) {
  const token = extractSessionToken(req);
  const session = await validateSession(token);
  if (!session) {
    return { ok: false as const, res: NextResponse.json({ success: false, error: { code: "AUTH_401", message: "Unauthorized" } }, { status: 401 }) };
  }
  return { ok: true as const, session };
}

export async function requireRole(req: NextRequest, roles: string[]) {
  const result = await requireSession(req);
  if (!result.ok) return result;
  const userRole = result.session.user?.role || "user";
  if (!roles.includes(userRole)) {
    return { ok: false as const, res: NextResponse.json({ success: false, error: { code: "AUTH_403", message: "Forbidden" } }, { status: 403 }) };
  }
  return result;
}
