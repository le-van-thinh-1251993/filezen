import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminDashboardContent } from "@/components/admin/admin-dashboard-content";
import { getDateRange, type DateRange } from "@/lib/date-utils";





async function getDashboardStats(dateRange: DateRange = "all") {
  const { start, end } = getDateRange(dateRange);

  // Build date filter for queries
  const dateFilter = start && end
    ? { gte: start, lte: end }
    : start
      ? { gte: start }
      : end
        ? { lte: end }
        : undefined;
  const [
    totalUsers,
    sessionsToday,
    sessionsWeek,
    sessionsInRange,
    totalFiles,
    totalJobs,
    successJobs,
    failedJobs,
    queuedJobs,
    processingJobs,
  ] = await Promise.all([
    // Total users - always count all, not filtered by date
    prisma.user.count(),
    // Active users today - always last 24 hours
    prisma.session.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
        userId: {
          not: null,
        },
      },
      select: {
        userId: true,
      },
    }),
    // Active users this week - always last 7 days
    prisma.session.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
        userId: {
          not: null,
        },
      },
      select: {
        userId: true,
      },
    }),
    // Sessions in selected date range (for files/jobs context)
    prisma.session.findMany({
      where: {
        ...(dateFilter ? { createdAt: dateFilter } : {}),
        userId: {
          not: null,
        },
      },
      select: {
        userId: true,
      },
    }),
    // Files count - filter by date range if specified
    prisma.file.count(
      dateFilter ? { where: { createdAt: dateFilter } } : undefined
    ),
    // Jobs count - filter by date range if specified
    prisma.job.count(
      dateFilter ? { where: { createdAt: dateFilter } } : undefined
    ),
    prisma.job.count({
      where: {
        status: "success",
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      }
    }),
    prisma.job.count({
      where: {
        status: "failed",
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      }
    }),
    prisma.job.count({
      where: {
        status: "queued",
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      }
    }),
    prisma.job.count({
      where: {
        status: "processing",
        ...(dateFilter ? { createdAt: dateFilter } : {}),
      }
    }),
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

  // Active users in selected date range
  const activeUsersInRange = new Set(
    sessionsInRange
      .map((s) => s.userId)
      .filter((id): id is string => id !== null)
  ).size;

  const errorRate =
    totalJobs > 0 ? ((failedJobs / totalJobs) * 100).toFixed(2) : "0.00";

  // Determine system status
  let systemStatus: "ok" | "warning" | "critical" = "ok";
  if (parseFloat(errorRate) > 5) {
    systemStatus = "critical";
  } else if (parseFloat(errorRate) > 2 || queuedJobs > 100) {
    systemStatus = "warning";
  }

  return {
    totalUsers,
    activeUsersToday,
    activeUsersWeek,
    activeUsersInRange,
    totalFiles,
    totalJobs,
    successJobs,
    failedJobs,
    queuedJobs,
    processingJobs,
    errorRate,
    systemStatus,
    dateRange,
  };
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ dateRange?: string }>;
}) {
  // Admin session is checked in AdminLayoutWrapper (client-side)
  // For server-side data fetching, we still need to verify session
  // But we'll let the layout wrapper handle the redirect

  // Handle Promise (Next.js 15+ REQUIRES searchParams to be a Promise)
  const resolvedSearchParams = await searchParams;
  const dateRange = (resolvedSearchParams?.dateRange as DateRange) || "all";

  // Fetch stats - handle errors outside of JSX
  let stats;
  let error: Error | null = null;

  try {
    stats = await getDashboardStats(dateRange);
  } catch (err) {
    error = err instanceof Error ? err : new Error("Failed to load dashboard statistics");
  }

  // Render JSX outside of try/catch
  if (error) {
    return (
      <div className="space-y-6">
        <AdminPageHeader
          titleKey="admin.dashboard.title"
          descriptionKey="admin.dashboard.description"
        />
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6">
          <p className="text-red-700 dark:text-red-300 font-semibold mb-2">
            Failed to load dashboard statistics
          </p>
          <p className="text-red-600 dark:text-red-400 text-sm">
            {error.message || "An error occurred while loading dashboard data. Please refresh the page."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.dashboard.title"
        descriptionKey="admin.dashboard.description"
      />
      <AdminDashboardContent stats={stats!} dateRange={dateRange} />
    </div>
  );
}







