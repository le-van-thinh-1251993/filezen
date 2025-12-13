import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { attachSessionCookie, createAndStoreSession, verifyPassword, getClientIp, SESSION_COOKIE_NAME } from "@/lib/auth";
import { consumeLoginAttempt } from "@/lib/rate-limit";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { loginSchema } from "@/lib/validation";
import { logAuth, logRateLimit } from "@/lib/logger";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const json = await req.json();
      const parsed = loginSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid login input', { errors: parsed.error.issues });
        return createErrorResponse("AUTH_002", "Invalid email or password format", 400, requestId);
      }

      const { email, password } = parsed.data;
      const ip = getClientIp(req);
      const limiterKey = `${ip || "unknown"}:${email}`;
      const limit = await consumeLoginAttempt(limiterKey);
      
      if (!limit.allowed) {
        logger.warn('Login rate limit hit', { email, ip });
        logRateLimit({ identifier: limiterKey, limit: 'login', ip, userId: undefined });
        const res = createErrorResponse("AUTH_RATE_LIMIT", "Too many login attempts. Please try again later.", 429, requestId);
        res.headers.set("Retry-After", `${Math.ceil(limit.resetMs / 1000)}`);
        return res;
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        logger.warn('Login failed - user not found', { email });
        logAuth('login_failed', { email, ip, reason: 'User not found' });
        return createErrorResponse("AUTH_101", "Wrong email or password", 401, requestId);
      }

      // OAuth users không có passwordHash
      if (!user.passwordHash) {
        logger.warn('Login failed - OAuth user tried password login', { email, userId: user.id });
        logAuth('login_failed', { userId: user.id, email, ip, reason: 'OAuth user, no password' });
        return createErrorResponse("AUTH_101", "Wrong email or password", 401, requestId);
      }

      const ok = await verifyPassword(user.passwordHash, password);
      if (!ok) {
        logger.warn('Login failed - wrong password', { email, userId: user.id });
        logAuth('login_failed', { userId: user.id, email, ip, reason: 'Wrong password' });
        return createErrorResponse("AUTH_101", "Wrong email or password", 401, requestId);
      }

      const { token, expiresAt } = await createAndStoreSession(user.id, req);
      
      logger.info('Login successful', { userId: user.id, email });
      logAuth('login_success', { userId: user.id, email, ip });

      // Create response with JSON data
      const res = NextResponse.json({
        success: true,
        data: { user: { id: user.id, email: user.email, role: user.role, locale: user.locale } },
        requestId,
      });
      
      // Attach session cookie - MUST be done after creating response
      // Set cookie directly on response
      const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "lax" as const,
        path: "/",
        expires: expiresAt,
        maxAge: Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000)),
      };
      
      res.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions);
      
      // Verify cookie was set
      const setCookieHeader = res.headers.get("Set-Cookie");
      logger.info('Login response prepared', { 
        userId: user.id, 
        cookieName: SESSION_COOKIE_NAME,
        hasSetCookieHeader: !!setCookieHeader,
        setCookieHeaderPreview: setCookieHeader ? setCookieHeader.substring(0, 100) : null,
        cookieValuePreview: token.substring(0, 20) + '...'
      });
      
      return res;
    } catch (err: any) {
      logger.error('Login error', { error: err.message, stack: err.stack });
      return createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
    }
  });
}
