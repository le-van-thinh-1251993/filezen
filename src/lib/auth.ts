import crypto from "crypto";
import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "./prisma";

const SESSION_COOKIE_NAME = "session_id";
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const SESSION_TTL_SECONDS = Number(process.env.SESSION_TTL_SECONDS || DEFAULT_SESSION_TTL_SECONDS);

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(hash: string, password: string) {
  return bcrypt.compare(password, hash);
}

export function deriveTokenHash(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function getClientIp(req: NextRequest) {
  const forwarded = req.headers.get("x-forwarded-for");
  const fromHeader = forwarded?.split(",")[0]?.trim();
  // NextRequest.ip is available on edge/runtime with proper proxy headers; fallback to X-Forwarded-For.
  return (req as unknown as { ip?: string }).ip || fromHeader || undefined;
}

export function buildSessionCookie(token: string, expiresAt: Date) {
  const attributes = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Expires=${expiresAt.toUTCString()}`,
    `Max-Age=${Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000))}`,
  ];

  // Only add Secure in production AND if not on localhost/vercel preview
  const isProduction = process.env.NODE_ENV === "production";
  const isVercel = process.env.VERCEL === "1";
  const isSecureDomain = isVercel || (isProduction && !process.env.NEXT_PUBLIC_BASE_URL?.includes("localhost"));

  if (isSecureDomain) {
    attributes.push("Secure");
  }

  return attributes.join("; ");
}

export function clearSessionCookie() {
  const expiredDate = new Date(0);
  return [
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Expires=${expiredDate.toUTCString()}; Max-Age=0`,
    process.env.NODE_ENV !== "development" ? "Secure" : undefined,
  ]
    .filter(Boolean)
    .join("; ");
}

export async function createAndStoreSession(userId: string, req: NextRequest) {
  const token = `${crypto.randomUUID()}${crypto.randomBytes(16).toString("hex")}`;
  const tokenHash = deriveTokenHash(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      ip: getClientIp(req),
      userAgent: req.headers.get("user-agent") || undefined,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function deleteSessionByToken(token?: string) {
  if (!token) return null;
  const tokenHash = deriveTokenHash(token);
  const session = await prisma.session.findUnique({ where: { tokenHash } });
  if (session) {
    await prisma.session.delete({ where: { tokenHash } });
  }
  return session;
}

export async function validateSession(token?: string) {
  if (!token) return null;
  const tokenHash = deriveTokenHash(token);
  const session = await prisma.session.findUnique({ where: { tokenHash }, include: { user: true } });
  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { tokenHash } }).catch(() => undefined);
    return null;
  }
  return session;
}

export function extractSessionToken(req: NextRequest) {
  const cookieHeader = req.headers.get("cookie") || "";
  const cookies = cookieHeader.split(";").map((c) => c.trim());
  for (const cookie of cookies) {
    if (cookie.startsWith(`${SESSION_COOKIE_NAME}=`)) {
      return cookie.split("=")[1];
    }
  }
  return undefined;
}

export function attachSessionCookie(res: NextResponse, token: string, expiresAt: Date) {
  res.headers.append("Set-Cookie", buildSessionCookie(token, expiresAt));
}

export function attachClearSessionCookie(res: NextResponse) {
  res.headers.append("Set-Cookie", clearSessionCookie());
}
