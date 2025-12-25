import { NextRequest, NextResponse } from "next/server";
import { requireSuperAdminApi } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { withLogging, createErrorResponse } from "@/lib/middleware";

export async function GET(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    try {
      // Step 1: Authenticate
      logger.info("Authenticating admin request", { requestId });
      const auth = await requireSuperAdminApi(request);
      if (!auth.ok) {
        logger.warn("Unauthorized access attempt to users API", {
          requestId,
          status: auth.res.status,
        });
        return auth.res;
      }

      logger.info("Fetching users", {
        adminId: auth.user.id,
        adminEmail: auth.user.email,
        requestId,
      });

      // Step 2: Parse query params
      const searchParams = request.nextUrl.searchParams;
      const page = parseInt(searchParams.get("page") || "1");
      const limit = parseInt(searchParams.get("limit") || "50");
      const skip = (page - 1) * limit;
      const roleFilter = searchParams.get("role");
      const searchQuery = searchParams.get("search");
      const startDate = searchParams.get("startDate");
      const endDate = searchParams.get("endDate");

      logger.info("Query params parsed", { 
        page, 
        limit, 
        skip, 
        roleFilter, 
        searchQuery, 
        startDate, 
        endDate,
        requestId 
      });

      // Step 3: Fetch users from database
      try {
        logger.info("Executing Prisma queries", { requestId });
        
        // First, try a simple count to test connection
        logger.info("Testing database connection with count query", { requestId });
        const total = await prisma.user.count().catch((err) => {
          logger.error("Count query failed", { error: err.message, requestId });
          throw err;
        });
        
        logger.info("Count query successful", { total, requestId });
        
        // Build where clause for filters
        const whereClause: any = {};
        
        // Role filter
        if (roleFilter && ["user", "premium", "admin", "super_admin"].includes(roleFilter)) {
          whereClause.role = roleFilter;
        }
        
        // Search filter (email or name)
        // Note: email uses CITEXT so it's already case-insensitive
        if (searchQuery && searchQuery.trim()) {
          whereClause.OR = [
            { email: { contains: searchQuery.trim() } },
            { name: { contains: searchQuery.trim(), mode: "insensitive" } },
            { lastName: { contains: searchQuery.trim(), mode: "insensitive" } },
          ];
        }
        
        // Date range filter
        if (startDate || endDate) {
          whereClause.createdAt = {};
          if (startDate) {
            whereClause.createdAt.gte = new Date(startDate);
          }
          if (endDate) {
            whereClause.createdAt.lte = new Date(endDate);
          }
        }
        
        // Count with filters
        const totalWithFilters = await prisma.user.count({ where: whereClause });
        
        // Then fetch users (simplified query first)
        logger.info("Fetching users list", { skip, take: limit, where: whereClause, requestId });
        const usersRaw = await prisma.user.findMany({
          skip,
          take: limit,
          where: whereClause,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            email: true,
            role: true,
            name: true,
            lastName: true,
            country: true,
            timezone: true,
            locale: true,
            createdAt: true,
            updatedAt: true,
            _count: {
              select: {
                files: true,
                jobs: true,
                sessions: true,
                oauthAccounts: true,
              },
            },
          },
        }).catch((err) => {
          logger.error("FindMany query failed", { error: err.message, requestId });
          throw err;
        });

        logger.info("Users fetched, now fetching OAuth accounts", {
          usersCount: usersRaw.length,
          requestId,
        });

        // Fetch OAuth accounts separately for each user
        const userIds = usersRaw.map((u) => u.id);
        const oauthAccountsMap = new Map<string, any[]>();
        
        if (userIds.length > 0) {
          try {
            const allOAuthAccounts = await prisma.oAuthAccount.findMany({
              where: { userId: { in: userIds } },
              select: {
                id: true,
                userId: true,
                provider: true,
                email: true,
                name: true,
              },
            });

            // Group by userId
            allOAuthAccounts.forEach((acc) => {
              if (!oauthAccountsMap.has(acc.userId)) {
                oauthAccountsMap.set(acc.userId, []);
              }
              oauthAccountsMap.get(acc.userId)!.push({
                id: acc.id,
                provider: acc.provider,
                email: acc.email,
                name: acc.name,
              });
            });
          } catch (oauthErr: unknown) {
            const errorMessage = oauthErr instanceof Error ? oauthErr.message : 'Unknown error';
            logger.warn("Failed to fetch OAuth accounts", {
              error: errorMessage,
              requestId,
            });
            // Continue without OAuth accounts
          }
        }

        // Combine users with their OAuth accounts
        const users = usersRaw.map((user) => ({
          ...user,
          oauthAccounts: oauthAccountsMap.get(user.id) || [],
        }));

        logger.info("Prisma queries completed", {
          usersCount: users.length,
          total,
          requestId,
        });

        // Step 4: Format response
        const response = {
          success: true,
          data: {
            users: Array.isArray(users) ? users : [],
            pagination: {
              page,
              limit,
              total: typeof totalWithFilters === "number" ? totalWithFilters : 0,
              totalPages: Math.ceil((typeof totalWithFilters === "number" ? totalWithFilters : 0) / limit),
            },
          },
          requestId,
        };

        logger.info("Users fetched successfully", {
          count: response.data.users.length,
          total: response.data.pagination.total,
          page: response.data.pagination.page,
          limit: response.data.pagination.limit,
          requestId,
        });

        return NextResponse.json(response, { status: 200 });
      } catch (dbError: unknown) {
        const errorMessage = dbError instanceof Error ? dbError.message : 'Unknown error';
        const errorStack = dbError instanceof Error ? dbError.stack : undefined;
        const errorCode = (dbError as { code?: string })?.code;
        const errorMeta = (dbError as { meta?: unknown })?.meta;
        logger.error("Database error fetching users", {
          error: errorMessage,
          stack: errorStack,
          code: errorCode,
          meta: errorMeta,
          requestId,
        });
        return createErrorResponse(
          "ADMIN_500",
          `Database error: ${errorMessage}`,
          500,
          requestId
        );
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      const errorName = error instanceof Error ? error.name : undefined;
      logger.error("Users list error (outer catch)", {
        error: errorMessage,
        stack: errorStack,
        name: errorName,
        requestId,
      });
      return createErrorResponse(
        "ADMIN_500",
        `Failed to fetch users: ${errorMessage}`,
        500,
        requestId
      );
    }
  });
}

export async function PATCH(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSuperAdminApi(request);
    if (!auth.ok) {
      return auth.res;
    }

    try {
      const body = await request.json();
      const { userId, role } = body;

      if (!userId || !role) {
        return createErrorResponse("ADMIN_400", "userId and role required", 400, requestId);
      }

      // Prevent self-demotion
      if (userId === auth.user.id && role !== "super_admin") {
        return createErrorResponse(
          "ADMIN_400",
          "Cannot demote yourself from super_admin",
          400,
          requestId
        );
      }

      // Validate role
      const validRoles = ["user", "admin", "super_admin"];
      if (!validRoles.includes(role)) {
        return createErrorResponse("ADMIN_400", "Invalid role", 400, requestId);
      }

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: { role },
        select: {
          id: true,
          email: true,
          role: true,
        },
      });

      // Log the action
      await prisma.auditLog.create({
        data: {
          userId: auth.user.id,
          action: "CHANGE_ROLE",
          resourceId: userId,
          metadata: {
            targetUserId: userId,
            targetEmail: updatedUser.email,
            oldRole: "unknown", // Could fetch before update if needed
            newRole: role,
          },
        },
      });

      logger.info("User role updated", {
        adminId: auth.user.id,
        targetUserId: userId,
        newRole: role,
      });

      return NextResponse.json({
        success: true,
        data: { user: updatedUser },
        requestId,
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error("Update user role error", { error: errorMessage });
      return createErrorResponse("ADMIN_500", "Failed to update user", 500, requestId);
    }
  });
}







