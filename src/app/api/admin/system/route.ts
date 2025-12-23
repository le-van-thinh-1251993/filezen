import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { getQueueLength } from "@/lib/queue";

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSuperAdminApi(request);
    if (!auth.ok) {
      return auth.res;
    }

    try {
      // Check database connection
      let databaseStatus: "healthy" | "warning" | "critical" = "healthy";
      try {
        await prisma.$queryRaw`SELECT 1`;
      } catch (dbError: unknown) {
        const errorMessage = dbError instanceof Error ? dbError.message : 'Unknown error';
        logger.error("Database health check failed", { error: errorMessage });
        databaseStatus = "critical";
      }

      // Check queue status
      let queueStatus: "healthy" | "warning" | "critical" = "healthy";
      try {
        const [highQueue, lowQueue] = await Promise.all([
          getQueueLength('high'),
          getQueueLength('low'),
        ]);
        const totalQueue = highQueue + lowQueue;
        if (totalQueue > 1000) {
          queueStatus = "critical";
        } else if (totalQueue > 500) {
          queueStatus = "warning";
        }
      } catch (queueError: unknown) {
        const errorMessage = queueError instanceof Error ? queueError.message : 'Unknown error';
        logger.error("Queue health check failed", { error: errorMessage });
        queueStatus = "warning";
      }

      // Check storage (mock for now - would check actual storage in production)
      const storageStatus: "healthy" | "warning" | "critical" = "healthy";

      // Check API response time
      const apiStartTime = Date.now();
      let apiStatus: "healthy" | "warning" | "critical" = "healthy";
      try {
        // Simple health check
        await prisma.user.count();
        const apiResponseTime = Date.now() - apiStartTime;
        if (apiResponseTime > 2000) {
          apiStatus = "critical";
        } else if (apiResponseTime > 1000) {
          apiStatus = "warning";
        }
      } catch (apiError: unknown) {
        const errorMessage = apiError instanceof Error ? apiError.message : 'Unknown error';
        logger.error("API health check failed", { error: errorMessage });
        apiStatus = "critical";
      }

      return NextResponse.json({
        success: true,
        data: {
          database: databaseStatus,
          queue: queueStatus,
          storage: storageStatus,
          api: apiStatus,
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("System status error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to fetch system status", 500, requestId);
    }
  });
}





