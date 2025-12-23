import { NextRequest, NextResponse } from "next/server";
import { validateSession } from "@/lib/auth";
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

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    try {
      const token = extractAdminSessionToken(request);
      
      if (!token) {
        return NextResponse.json({
          success: true,
          data: { authenticated: false },
          requestId,
        });
      }

      const session = await validateSession(token);
      
      if (!session || !session.user) {
        return NextResponse.json({
          success: true,
          data: { authenticated: false },
          requestId,
        });
      }

      // Check if user is super_admin
      if (session.user.role !== "super_admin") {
        return NextResponse.json({
          success: true,
          data: { authenticated: false },
          requestId,
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          authenticated: true,
          user: {
            id: session.user.id,
            email: session.user.email,
            role: session.user.role,
          },
        },
        requestId,
      });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      logger.error("Check admin session error", { error: errorMessage });
      return createErrorResponse("AUTH_500", "Internal server error", 500, requestId);
    }
  });
}






