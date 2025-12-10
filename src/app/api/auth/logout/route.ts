import { NextRequest, NextResponse } from "next/server";
import { attachClearSessionCookie, deleteSessionByToken, extractSessionToken, getClientIp } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { logAuth } from "@/lib/logger";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const token = extractSessionToken(req);
      const session = await deleteSessionByToken(token);

      if (session) {
        logger.info('User logged out', { userId: session.userId });
        logAuth('logout', { userId: session.userId || undefined, ip: getClientIp(req) });
      }

      const res = NextResponse.json({ success: true, requestId });
      attachClearSessionCookie(res);
      return res;
    } catch (err: any) {
      logger.error('Logout error', { error: err.message, stack: err.stack });
      const res = createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
      attachClearSessionCookie(res);
      return res;
    }
  });
}
