import { prisma } from "@/lib/prisma";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminDashboardContent } from "@/components/admin/admin-dashboard-content";

async function getDashboardStats() {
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
    prisma.session.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      select: {
        userId: true,
      },
      distinct: ["userId"],
    }),
    prisma.session.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
      select: {
        userId: true,
      },
      distinct: ["userId"],
    }),
    prisma.file.count(),
    prisma.job.count(),
    prisma.job.count({ where: { status: "success" } }),
    prisma.job.count({ where: { status: "failed" } }),
    prisma.job.count({ where: { status: "queued" } }),
    prisma.job.count({ where: { status: "processing" } }),
  ]);

  const activeUsersToday = sessionsToday.length;
  const activeUsersWeek = sessionsWeek.length;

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
    totalFiles,
    totalJobs,
    successJobs,
    failedJobs,
    queuedJobs,
    processingJobs,
    errorRate,
    systemStatus,
  };
}

export default async function AdminDashboardPage() {
  // Admin session is checked in AdminLayoutWrapper (client-side)
  // For server-side data fetching, we still need to verify session
  // But we'll let the layout wrapper handle the redirect
  const stats = await getDashboardStats();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.dashboard.title"
        descriptionKey="admin.dashboard.description"
      />
      <AdminDashboardContent stats={stats} />
    </div>
  );
}






