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
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      
      // Get tool usage statistics with groupBy
      const toolStats = await prisma.job.groupBy({
        by: ['tool'],
        _count: {
          id: true,
        },
        where: {
          createdAt: {
            gte: thirtyDaysAgo,
          },
        },
      });

      // Get success/failed counts and average processing time per tool
      const toolStatsWithStatus = await Promise.all(
        toolStats.map(async (stat) => {
          const [success, failed, avgTimeResult] = await Promise.all([
            prisma.job.count({
              where: {
                tool: stat.tool,
                status: 'success',
                createdAt: {
                  gte: thirtyDaysAgo,
                },
              },
            }),
            prisma.job.count({
              where: {
                tool: stat.tool,
                status: 'failed',
                createdAt: {
                  gte: thirtyDaysAgo,
                },
              },
            }),
            // Calculate average processing time from startedAt and finishedAt
            prisma.$queryRaw<{ avg: number | null }[]>`
              SELECT AVG(EXTRACT(EPOCH FROM (finished_at - started_at)) * 1000) as avg
              FROM jobs
              WHERE tool = ${stat.tool}
              AND status = 'success'
              AND started_at IS NOT NULL
              AND finished_at IS NOT NULL
              AND created_at >= ${thirtyDaysAgo}
            `,
          ]);

          const avgProcessingTime = avgTimeResult[0]?.avg 
            ? Math.round(avgTimeResult[0].avg)
            : 0;

          return {
            tool: stat.tool || 'unknown',
            count: stat._count.id,
            success,
            failed,
            avgProcessingTime,
          };
        })
      );

      // Sort by count descending
      toolStatsWithStatus.sort((a, b) => b.count - a.count);

      return NextResponse.json({
        success: true,
        data: {
          stats: toolStatsWithStatus,
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("Stats error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to fetch stats", 500, requestId);
    }
  });
}





