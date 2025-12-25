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
      const page = parseInt(searchParams.get("page") || "1");
      const limit = parseInt(searchParams.get("limit") || "50");
      const skip = (page - 1) * limit;
      const action = searchParams.get("action");
      const userId = searchParams.get("userId");
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");

      const where: {
        action?: string;
        userId?: string;
        createdAt?: {
          gte?: Date;
          lte?: Date;
        };
      } = {};
      if (action) {
        where.action = action;
      }
      if (userId) {
        where.userId = userId;
      }
      if (startDate || endDate) {
        where.createdAt = {};
        if (startDate) {
          where.createdAt.gte = new Date(startDate);
        }
        if (endDate) {
          where.createdAt.lte = new Date(endDate);
        }
      }

      const [logs, total] = await Promise.all([
        prisma.auditLog.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: {
                id: true,
                email: true,
                role: true,
              },
            },
          },
        }),
        prisma.auditLog.count({ where }),
      ]);

      // Sanitize sensitive data
      const sanitizedLogs = logs.map((log) => ({
        id: log.id.toString(),
        userId: log.userId,
        userEmail: log.user?.email || null,
        action: log.action,
        resourceId: log.resourceId,
        metadata: log.metadata,
        createdAt: log.createdAt,
      }));

      return NextResponse.json({
        success: true,
        data: {
          logs: sanitizedLogs,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("Audit logs error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to fetch audit logs", 500, requestId);
    }
  });
}







