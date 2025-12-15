import { NextRequest, NextResponse } from "next/server";
import { cleanupTempFiles } from "@/lib/server-utils";
import { requireRole } from "@/lib/role-guard";
import { createErrorResponse, withLogging } from "@/lib/middleware";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireRole(request, ["admin"]);
    if (!auth.ok) {
      logger.warn("Cleanup access denied");
      return auth.res;
    }

    try {
      await cleanupTempFiles();
      return NextResponse.json({ success: true, requestId });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      const errorStack = err instanceof Error ? err.stack : undefined;
      logger.error("Cleanup error", { error: errorMessage, stack: errorStack });
      return createErrorResponse("CLEANUP_500", "Cleanup failed.", 500, requestId);
    }
  });
}
