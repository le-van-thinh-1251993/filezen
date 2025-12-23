import { NextRequest, NextResponse } from "next/server";
import { deleteSessionByToken } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";

const ADMIN_SESSION_COOKIE_NAME = "admin_session_id";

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

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    try {
      const token = extractAdminSessionToken(request);
      
      if (token) {
        await deleteSessionByToken(token);
        logger.info("Admin logout successful");
      }

      const res = NextResponse.json(
        {
          success: true,
          message: "Logged out successfully",
          requestId,
        },
        { status: 200 }
      );

      // Clear admin session cookie
      res.cookies.set(ADMIN_SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV !== "development",
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
        maxAge: 0,
      });

      return res;
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      logger.error("Admin logout error", { error: errorMessage });
      return createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
    }
  });
}






