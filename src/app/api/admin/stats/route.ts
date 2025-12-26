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
      const searchParams = request.nextUrl.searchParams;
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");
      const userRole = searchParams.get("userRole"); // 'user', 'premium', 'admin', 'super_admin', or null for all
      
      // Build date filter - only if dates are provided
      const dateFilter: { gte?: Date; lte?: Date } = {};
      if (startDate) {
        dateFilter.gte = new Date(startDate);
      }
      if (endDate) {
        dateFilter.lte = new Date(endDate);
      }

      // Build user role filter
      const userRoleFilter: { role?: string } = {};
      if (userRole && ['user', 'premium', 'admin', 'super_admin'].includes(userRole)) {
        userRoleFilter.role = userRole;
      }
      
      // Get tool usage statistics - count ALL jobs created (all statuses)
      // This represents total button clicks/actions, not just successful downloads
      const hasDateFilter = dateFilter && typeof dateFilter === 'object' && Object.keys(dateFilter).length > 0;
      const hasUserRoleFilter = userRoleFilter && typeof userRoleFilter === 'object' && Object.keys(userRoleFilter).length > 0;
      
      const baseWhere = {
        ...(hasDateFilter ? { createdAt: dateFilter } : {}),
        ...(hasUserRoleFilter ? {
          user: userRoleFilter
        } : {}),
      };

      // Count ALL jobs created (total button clicks/actions)
      const toolStats = await prisma.job.groupBy({
        by: ['tool'],
        _count: {
          id: true,
        },
        where: baseWhere,
      });

      logger.info('Tool stats query', { 
        toolCount: toolStats.length, 
        hasDateFilter: hasDateFilter,
        dateFilter 
      });

      // Get success/failed counts and average processing time per tool
      // Also get breakdown by user role
      const toolStatsWithStatus = await Promise.all(
        toolStats.map(async (stat) => {
          const toolWhere = {
            tool: stat.tool,
            ...(hasDateFilter ? { createdAt: dateFilter } : {}),
            ...(hasUserRoleFilter ? {
              user: userRoleFilter
            } : {}),
          };

          const [success, failed, avgTimeResult, roleBreakdown] = await Promise.all([
            // Count successful downloads (jobs with resultKey)
            prisma.job.count({
              where: {
                ...toolWhere,
                status: 'success',
                resultKey: { not: null },
              },
            }),
            // Count failed jobs
            prisma.job.count({
              where: {
                ...toolWhere,
                status: 'failed',
              },
            }),
            // Calculate average processing time from startedAt and finishedAt
            prisma.job.findMany({
              where: {
                ...toolWhere,
                status: 'success',
                resultKey: { not: null },
                startedAt: { not: null },
                finishedAt: { not: null },
              },
              select: {
                startedAt: true,
                finishedAt: true,
              },
            }),
            // Get breakdown by user role (all jobs, not just success)
            prisma.job.groupBy({
              by: ['userId'],
              _count: {
                id: true,
              },
              where: toolWhere,
            }),
          ]);

          // Get user roles for breakdown
          const roleStats: Record<string, number> = {};
          if (roleBreakdown.length > 0) {
            const userIds = roleBreakdown.map(r => r.userId).filter(Boolean) as string[];
            if (userIds.length > 0) {
              const users = await prisma.user.findMany({
                where: { id: { in: userIds } },
                select: { id: true, role: true },
              });
              
              const userRoleMap = new Map(users.map(u => [u.id, u.role]));
              
              roleBreakdown.forEach(stat => {
                if (stat.userId) {
                  const role = userRoleMap.get(stat.userId) || 'user';
                  roleStats[role] = (roleStats[role] || 0) + stat._count.id;
                } else {
                  // Anonymous users
                  roleStats['anonymous'] = (roleStats['anonymous'] || 0) + stat._count.id;
                }
              });
            }
          }

          // Calculate average processing time
          let avgProcessingTime = 0;
          if (avgTimeResult.length > 0) {
            const totalTime = avgTimeResult.reduce((sum, job) => {
              if (job.startedAt && job.finishedAt) {
                return sum + (job.finishedAt.getTime() - job.startedAt.getTime());
              }
              return sum;
            }, 0);
            avgProcessingTime = Math.round(totalTime / avgTimeResult.length);
          }

          return {
            tool: stat.tool || 'unknown',
            count: stat._count.id, // Total jobs created (total button clicks/actions)
            success,
            failed,
            avgProcessingTime,
            byRole: roleStats, // Breakdown by user role
          };
        })
      );

      // Sort by count descending
      toolStatsWithStatus.sort((a, b) => b.count - a.count);

      logger.info('Tool stats result', { 
        statsCount: toolStatsWithStatus.length,
        tools: toolStatsWithStatus.map(s => ({ tool: s.tool, count: s.count }))
      });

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






