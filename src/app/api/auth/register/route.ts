import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, createAndStoreSession, hashPassword, getClientIp } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { registerSchema } from "@/lib/validation";
import { logAuth } from "@/lib/logger";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const json = await req.json();
      const parsed = registerSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid registration input', { errors: parsed.error.issues });
        return createErrorResponse("AUTH_002", "Invalid email or password format", 400, requestId);
      }

      const { email, password } = parsed.data;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        logger.warn('Registration failed - email exists', { email });
        return createErrorResponse("AUTH_001", "Email already exists", 409, requestId);
      }

      const passwordHash = await hashPassword(password);
      const user = await prisma.user.create({
        data: {
          email,
          passwordHash,
        },
      });

      logger.info('User registered successfully', { userId: user.id, email: user.email });
      logAuth('register', { userId: user.id, email: user.email, ip: getClientIp(req) });

      const { token, expiresAt } = await createAndStoreSession(user.id, req);
      const res = NextResponse.json({
        success: true,
        data: {
          user: { id: user.id, email: user.email, role: user.role, locale: user.locale },
        },
        requestId,
      });

      // Set cookie directly
      res.cookies.set("session_id", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "lax",
        path: "/",
        expires: expiresAt,
        maxAge: Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)),
      });
      
      return res;
    } catch (err: any) {
      logger.error('Register error', { error: err.message, stack: err.stack });
      return createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
    }
  });
}
