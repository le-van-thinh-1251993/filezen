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
      const [
        totalUsers,
        sessionsToday,
        sessionsWeek,
        totalFiles,
        totalJobs,
        successJobs,
        failedJobs,
        queuedJobs,
        processingJobs,
      ] = await Promise.all([
        prisma.user.count(),
        // Get all sessions from last 24 hours, then count unique userIds
        prisma.session.findMany({
          where: {
            createdAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
            userId: {
              not: null, // Only count sessions with userId (exclude null)
            },
          },
          select: {
            userId: true,
          },
        }),
        // Get all sessions from last 7 days, then count unique userIds
        prisma.session.findMany({
          where: {
            createdAt: {
              gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
            },
            userId: {
              not: null, // Only count sessions with userId (exclude null)
            },
          },
          select: {
            userId: true,
          },
        }),
        prisma.file.count(),
        prisma.job.count(),
        prisma.job.count({ where: { status: "success" } }),
        prisma.job.count({ where: { status: "failed" } }),
        prisma.job.count({ where: { status: "queued" } }),
        prisma.job.count({ where: { status: "processing" } }),
      ]);

      // Count unique userIds (filter out null and duplicates)
      const activeUsersToday = new Set(
        sessionsToday
          .map((s) => s.userId)
          .filter((id): id is string => id !== null)
      ).size;
      const activeUsersWeek = new Set(
        sessionsWeek
          .map((s) => s.userId)
          .filter((id): id is string => id !== null)
      ).size;

      const errorRate =
        totalJobs > 0 ? ((failedJobs / totalJobs) * 100).toFixed(2) : "0.00";

      let systemStatus: "ok" | "warning" | "critical" = "ok";
      if (parseFloat(errorRate) > 5) {
        systemStatus = "critical";
      } else if (parseFloat(errorRate) > 2 || queuedJobs > 100) {
        systemStatus = "warning";
      }

      return NextResponse.json({
        success: true,
        data: {
          totalUsers,
          activeUsersToday,
          activeUsersWeek,
          totalFiles,
          totalJobs,
          successJobs,
          failedJobs,
          queuedJobs,
          processingJobs,
          errorRate: parseFloat(errorRate),
          systemStatus,
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("Dashboard stats error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to fetch stats", 500, requestId);
    }
  });
}







