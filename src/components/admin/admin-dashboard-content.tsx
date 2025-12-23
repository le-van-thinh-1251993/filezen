"use client";

import { StatsCard } from "@/components/admin/stats-card";
import { Users, Activity, FileText, AlertCircle, CheckCircle2, Clock, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";
import { useState } from "react";

interface DashboardStats {
  totalUsers: number;
  activeUsersToday: number;
  activeUsersWeek: number;
  totalFiles: number;
  totalJobs: number;
  successJobs: number;
  failedJobs: number;
  queuedJobs: number;
  processingJobs: number;
  errorRate: string;
  systemStatus: "ok" | "warning" | "critical";
}

interface AdminDashboardContentProps {
  stats: DashboardStats;
}

export function AdminDashboardContent({ stats }: AdminDashboardContentProps) {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);

  const handleExportCSV = () => {
    setExporting(true);
    try {
      const exportData = [
        {
          Metric: t["admin.dashboard.totalUsers"] || "Total Users",
          Value: stats.totalUsers,
        },
        {
          Metric: t["admin.dashboard.activeToday"] || "Active Today",
          Value: stats.activeUsersToday,
        },
        {
          Metric: t["admin.dashboard.activeWeek"] || "Active This Week",
          Value: stats.activeUsersWeek,
        },
        {
          Metric: t["admin.dashboard.filesProcessed"] || "Files Processed",
          Value: stats.totalFiles,
        },
        {
          Metric: t["admin.dashboard.totalJobs"] || "Total Jobs",
          Value: stats.totalJobs,
        },
        {
          Metric: t["admin.dashboard.errorRate"] || "Error Rate",
          Value: `${stats.errorRate}%`,
        },
        {
          Metric: t["admin.dashboard.systemStatus"] || "System Status",
          Value: stats.systemStatus,
        },
      ];
      exportToCSV(exportData, `dashboard_stats_${new Date().toISOString().split("T")[0]}`);
      toast.success("Dashboard stats exported to CSV");
    } catch {
      toast.error("Failed to export stats");
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = () => {
    setExporting(true);
    try {
      const exportData = [
        {
          Metric: t["admin.dashboard.totalUsers"] || "Total Users",
          Value: stats.totalUsers,
        },
        {
          Metric: t["admin.dashboard.activeToday"] || "Active Today",
          Value: stats.activeUsersToday,
        },
        {
          Metric: t["admin.dashboard.activeWeek"] || "Active This Week",
          Value: stats.activeUsersWeek,
        },
        {
          Metric: t["admin.dashboard.filesProcessed"] || "Files Processed",
          Value: stats.totalFiles,
        },
        {
          Metric: t["admin.dashboard.totalJobs"] || "Total Jobs",
          Value: stats.totalJobs,
        },
        {
          Metric: t["admin.dashboard.errorRate"] || "Error Rate",
          Value: `${stats.errorRate}%`,
        },
        {
          Metric: t["admin.dashboard.systemStatus"] || "System Status",
          Value: stats.systemStatus,
        },
      ];
      exportToXLSX(exportData, `dashboard_stats_${new Date().toISOString().split("T")[0]}`, "Dashboard Stats");
      toast.success("Dashboard stats exported to XLSX");
    } catch {
      toast.error("Failed to export stats");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      {/* Export Buttons */}
      <div className="flex justify-end gap-2 mb-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCSV}
          disabled={exporting}
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          {exporting ? t["admin.export.exporting"] || "Exporting..." : t["admin.export.csv"] || "Export CSV"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportXLSX}
          disabled={exporting}
          className="flex items-center gap-2"
        >
          <Download className="h-4 w-4" />
          {exporting ? t["admin.export.exporting"] || "Exporting..." : t["admin.export.xlsx"] || "Export XLSX"}
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatsCard
          title={t["admin.dashboard.totalUsers"] || "Total Users"}
          value={stats.totalUsers}
          description={t["admin.dashboard.totalUsersDesc"] || "All registered users"}
          icon={Users}
        />
        <StatsCard
          title={t["admin.dashboard.activeToday"] || "Active Today"}
          value={stats.activeUsersToday}
          description={t["admin.dashboard.activeTodayDesc"] || "Users active in last 24 hours"}
          icon={Activity}
        />
        <StatsCard
          title={t["admin.dashboard.activeWeek"] || "Active This Week"}
          value={stats.activeUsersWeek}
          description={t["admin.dashboard.activeWeekDesc"] || "Users active in last 7 days"}
          icon={Activity}
        />
        <StatsCard
          title={t["admin.dashboard.filesProcessed"] || "Files Processed"}
          value={stats.totalFiles}
          description={t["admin.dashboard.filesProcessedDesc"] || "Total files uploaded"}
          icon={FileText}
        />
        <StatsCard
          title={t["admin.dashboard.totalJobs"] || "Total Jobs"}
          value={stats.totalJobs}
          description={t["admin.dashboard.totalJobsDesc"] || "All processing jobs"}
          icon={FileText}
        />
        <StatsCard
          title={t["admin.dashboard.queueStatus"] || "Queue Status"}
          value={stats.queuedJobs + stats.processingJobs}
          description={`${stats.queuedJobs} queued, ${stats.processingJobs} processing`}
          icon={Clock}
        />
        <StatsCard
          title={t["admin.dashboard.errorRate"] || "Error Rate"}
          value={`${stats.errorRate}%`}
          description={`${stats.failedJobs} failed out of ${stats.totalJobs}`}
          icon={AlertCircle}
          className={
            parseFloat(stats.errorRate) > 5
              ? "border-red-300 dark:border-red-700"
              : parseFloat(stats.errorRate) > 2
              ? "border-yellow-300 dark:border-yellow-700"
              : ""
          }
        />
        <StatsCard
          title={t["admin.dashboard.systemStatus"] || "System Status"}
          value={
            stats.systemStatus === "ok"
              ? t["admin.dashboard.systemOk"] || "OK"
              : stats.systemStatus === "warning"
              ? t["admin.dashboard.systemWarning"] || "Warning"
              : t["admin.dashboard.systemCritical"] || "Critical"
          }
          description={
            stats.systemStatus === "ok"
              ? t["admin.dashboard.systemOkDesc"] || "All systems operational"
              : stats.systemStatus === "warning"
              ? t["admin.dashboard.systemWarningDesc"] || "Some issues detected"
              : t["admin.dashboard.systemCriticalDesc"] || "Critical issues require attention"
          }
          icon={stats.systemStatus === "ok" ? CheckCircle2 : AlertCircle}
          className={
            stats.systemStatus === "ok"
              ? "border-green-300 dark:border-green-700"
              : stats.systemStatus === "warning"
              ? "border-yellow-300 dark:border-yellow-700"
              : "border-red-300 dark:border-red-700"
          }
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>{t["admin.dashboard.quickActions"] || "Quick Actions"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <a
              href="/admin/stats"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold">{t["admin.dashboard.viewStatistics"] || "View Statistics"}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t["admin.dashboard.viewStatisticsDesc"] || "Detailed usage analytics"}
              </p>
            </a>
            <a
              href="/admin/users"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold">{t["admin.dashboard.manageUsers"] || "Manage Users"}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t["admin.dashboard.manageUsersDesc"] || "View and manage user roles"}
              </p>
            </a>
            <a
              href="/admin/system"
              className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <h3 className="font-semibold">{t["admin.dashboard.systemStatusLink"] || "System Status"}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t["admin.dashboard.systemStatusLinkDesc"] || "Monitor system health"}
              </p>
            </a>
          </div>
        </CardContent>
      </Card>
    </>
  );
}






