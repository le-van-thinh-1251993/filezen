import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { withLogging, createErrorResponse } from "@/lib/middleware";

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSuperAdminApi(request);
    if (!auth.ok) {
      return auth.res;
    }

    try {
      // Check database connection
      let databaseStatus: "healthy" | "warning" | "critical" = "healthy";
      let databaseMessage = "Database connection healthy";
      try {
        const startTime = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        const responseTime = Date.now() - startTime;
        if (responseTime > 1000) {
          databaseStatus = "warning";
          databaseMessage = `Database response time: ${responseTime}ms - Slow response detected`;
        } else {
          databaseMessage = `Database response time: ${responseTime}ms`;
        }
      } catch (dbError: unknown) {
        const errorMessage = dbError instanceof Error ? dbError.message : 'Unknown error';
        logger.error("Database health check failed", { error: errorMessage });
        databaseStatus = "critical";
        databaseMessage = `Database connection failed: ${errorMessage}`;
      }

      // Check queue status from database (real data)
      let queueStatus: "healthy" | "warning" | "critical" = "healthy";
      let queueMessage = "";
      try {
        const [queuedJobs, processingJobs] = await Promise.all([
          prisma.job.count({ where: { status: 'queued' } }),
          prisma.job.count({ where: { status: 'processing' } }),
        ]);
        const totalQueue = queuedJobs + processingJobs;
        if (totalQueue > 1000) {
          queueStatus = "critical";
          queueMessage = `${totalQueue} jobs in queue (${queuedJobs} queued, ${processingJobs} processing) - Critical threshold exceeded`;
        } else if (totalQueue > 500) {
          queueStatus = "warning";
          queueMessage = `${totalQueue} jobs in queue (${queuedJobs} queued, ${processingJobs} processing) - High load detected`;
        } else {
          queueMessage = `${totalQueue} jobs in queue (${queuedJobs} queued, ${processingJobs} processing)`;
        }
      } catch (queueError: unknown) {
        const errorMessage = queueError instanceof Error ? queueError.message : 'Unknown error';
        logger.error("Queue health check failed", { error: errorMessage });
        queueStatus = "warning";
        queueMessage = `Unable to check queue status: ${errorMessage}`;
      }

      // Check storage from database
      let storageStatus: "healthy" | "warning" | "critical" = "healthy";
      let storageMessage = "";
      try {
        const storageResult = await prisma.file.aggregate({
          _sum: {
            sizeBytes: true,
          },
        });
        const totalStorageBytes = storageResult._sum.sizeBytes 
          ? Number(storageResult._sum.sizeBytes) 
          : 0;
        const totalStorageGB = totalStorageBytes / (1024 * 1024 * 1024);
        
        if (totalStorageGB > 1000) { // 1TB
          storageStatus = "critical";
          storageMessage = `Storage usage: ${totalStorageGB.toFixed(2)} GB - Critical threshold exceeded`;
        } else if (totalStorageGB > 500) { // 500GB
          storageStatus = "warning";
          storageMessage = `Storage usage: ${totalStorageGB.toFixed(2)} GB - High usage detected`;
        } else {
          storageMessage = `Storage usage: ${totalStorageGB.toFixed(2)} GB`;
        }
      } catch (storageError: unknown) {
        const errorMessage = storageError instanceof Error ? storageError.message : 'Unknown error';
        logger.error("Storage health check failed", { error: errorMessage });
        storageStatus = "warning";
        storageMessage = `Unable to check storage: ${errorMessage}`;
      }

      // Check API response time
      const apiStartTime = Date.now();
      let apiStatus: "healthy" | "warning" | "critical" = "healthy";
      let apiMessage = "";
      try {
        // Simple health check
        await prisma.user.count();
        const apiResponseTime = Date.now() - apiStartTime;
        if (apiResponseTime > 2000) {
          apiStatus = "critical";
          apiMessage = `API response time: ${apiResponseTime}ms - Critical threshold exceeded`;
        } else if (apiResponseTime > 1000) {
          apiStatus = "warning";
          apiMessage = `API response time: ${apiResponseTime}ms - Slow response detected`;
        } else {
          apiMessage = `API response time: ${apiResponseTime}ms`;
        }
      } catch (apiError: unknown) {
        const errorMessage = apiError instanceof Error ? apiError.message : 'Unknown error';
        logger.error("API health check failed", { error: errorMessage });
        apiStatus = "critical";
        apiMessage = `API health check failed: ${errorMessage}`;
      }

      return NextResponse.json({
        success: true,
        data: {
          database: databaseStatus,
          databaseMessage,
          queue: queueStatus,
          queueMessage,
          storage: storageStatus,
          storageMessage,
          api: apiStatus,
          apiMessage,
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






