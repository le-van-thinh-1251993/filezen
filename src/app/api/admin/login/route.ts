import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, getClientIp } from "@/lib/auth";
import { createErrorResponse, withLogging } from "@/lib/middleware";
import { loginSchema } from "@/lib/validation";
import crypto from "crypto";

const ADMIN_SESSION_COOKIE_NAME = "admin_session_id";
const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

function deriveTokenHash(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function createAdminSession(userId: string, req: NextRequest) {
  const token = `${crypto.randomUUID()}${crypto.randomBytes(16).toString("hex")}`;
  const tokenHash = deriveTokenHash(token);
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_TTL_SECONDS * 1000);

  // Store admin session in database with a flag
  await prisma.session.create({
    data: {
      userId,
      tokenHash,
      ip: getClientIp(req),
      userAgent: req.headers.get("user-agent") || undefined,
      expiresAt,
      // We'll use metadata to mark this as admin session
      // Note: You might want to add an 'isAdmin' field to Session model if needed
    },
  });

  return { token, expiresAt };
}

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    try {
      const json = await request.json();
      const parsed = loginSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn("Invalid admin login input", { errors: parsed.error.issues });
        return createErrorResponse(
          "AUTH_002",
          "Invalid email or password format",
          400,
          requestId
        );
      }

      const { email, password } = parsed.data;
      const ip = getClientIp(request);

      // Check if user exists
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        logger.warn("Admin login failed - user not found", { email });
        logger.info("Admin login failed - user not found", { email, ip, reason: "User not found" });
        return createErrorResponse(
          "AUTH_101",
          "Wrong email or password",
          401,
          requestId
        );
      }

      // CRITICAL: Only super_admin can login to admin dashboard
      if (user.role !== "super_admin") {
        logger.warn("Admin login failed - not super_admin", {
          email,
          userId: user.id,
          role: user.role,
        });
        logger.info("Admin login failed - not super_admin", {
          userId: user.id,
          email,
          ip,
          reason: "Not super_admin",
        });
        return createErrorResponse(
          "AUTH_403",
          "Access denied. Super admin only.",
          403,
          requestId
        );
      }

      // Check if user has password (OAuth users can't use password login)
      if (!user.passwordHash) {
        logger.warn("Admin login failed - OAuth user tried password login", {
          email,
          userId: user.id,
        });
        logger.info("Admin login failed - OAuth user tried password login", {
          userId: user.id,
          email,
          ip,
          reason: "OAuth user, no password",
        });
        return createErrorResponse(
          "AUTH_101",
          "Wrong email or password",
          401,
          requestId
        );
      }

      // Verify password
      const ok = await verifyPassword(user.passwordHash, password);
      if (!ok) {
        logger.warn("Admin login failed - wrong password", {
          email,
          userId: user.id,
        });
        logger.info("Admin login failed - wrong password", {
          userId: user.id,
          email,
          ip,
          reason: "Wrong password",
        });
        return createErrorResponse(
          "AUTH_101",
          "Wrong email or password",
          401,
          requestId
        );
      }

      // Create admin session
      const { token, expiresAt } = await createAdminSession(user.id, request);

      logger.info("Admin login successful", { userId: user.id, email });
      logger.info("Admin login successful", { userId: user.id, email, ip });

      // Create response
      const res = NextResponse.json(
        {
          success: true,
          data: {
            user: {
              id: user.id,
              email: user.email,
              role: user.role,
            },
          },
          requestId,
        },
        { status: 200 }
      );

      // Set admin session cookie
      // Use path: "/" to ensure cookie is accessible on all /admin/* routes
      res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "lax",
        path: "/",
        expires: expiresAt,
        maxAge: ADMIN_SESSION_TTL_SECONDS,
      });
      
      logger.info("Admin session cookie set", {
        cookieName: ADMIN_SESSION_COOKIE_NAME,
        path: "/",
        expiresAt: expiresAt.toISOString(),
      });

      return res;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      const errorStack = err instanceof Error ? err.stack : undefined;
      logger.error("Admin login error", {
        error: errorMessage,
        stack: errorStack,
      });
      return createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
    }
  });
}






