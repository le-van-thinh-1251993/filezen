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
      // Get total requests (all jobs)
      const totalRequests = await prisma.job.count();

      // Get total storage used (sum of all file sizes)
      const storageResult = await prisma.file.aggregate({
        _sum: {
          sizeBytes: true,
        },
      });

      const totalStorageBytes = storageResult._sum.sizeBytes 
        ? Number(storageResult._sum.sizeBytes) 
        : 0;

      // Format storage to human-readable format
      const formatStorage = (bytes: number): string => {
        if (bytes === 0) return "0 B";
        const k = 1024;
        const sizes = ["B", "KB", "MB", "GB", "TB"];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
      };

      // Get usage by tool
      const toolUsage = await prisma.job.groupBy({
        by: ['tool'],
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
      });

      // Get top users by usage
      const topUsers = await prisma.job.groupBy({
        by: ['userId'],
        _count: {
          id: true,
        },
        orderBy: {
          _count: {
            id: 'desc',
          },
        },
        take: 10,
      });

      // Get user details for top users
      const topUsersWithDetails = await Promise.all(
        topUsers
          .filter(stat => stat.userId)
          .map(async (stat) => {
            const user = await prisma.user.findUnique({
              where: { id: stat.userId! },
              select: {
                id: true,
                email: true,
                name: true,
                lastName: true,
              },
            });
            return {
              userId: stat.userId,
              count: stat._count.id,
              user: user ? {
                email: user.email,
                name: user.name || '',
                lastName: user.lastName || '',
              } : null,
            };
          })
      );

      return NextResponse.json({
        success: true,
        data: {
          totalRequests,
          totalStorageBytes,
          totalStorageUsed: formatStorage(totalStorageBytes),
          usageByTool: toolUsage.map((stat) => ({
            tool: stat.tool || 'unknown',
            count: stat._count.id,
          })),
          topUsers: topUsersWithDetails,
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("Billing stats error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to fetch billing stats", 500, requestId);
    }
  });
}

