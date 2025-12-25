"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatsCard } from "./stats-card";
import { FileText, HardDrive, Download, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface BillingStatsData {
  totalRequests: number;
  totalStorageBytes: number;
  totalStorageUsed: string;
  usageByTool: Array<{ tool: string; count: number }>;
  topUsers: Array<{
    userId: string | null;
    count: number;
    user: {
      email: string;
      name: string;
      lastName: string;
    } | null;
  }>;
}

export function BillingStats() {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<BillingStatsData | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const res = await fetch('/api/admin/billing-stats', {
        credentials: 'include',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError('Unauthorized. Please login again.');
          return;
        }
        throw new Error(`Failed to fetch stats: ${res.status}`);
      }
      
      const data = await res.json();
      if (data.success && data.data) {
        setStats(data.data);
      } else {
        setError(data.error || 'Failed to fetch billing stats');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('Request timeout. Please try again.');
      } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
        setError('Network error. Please check your connection.');
      } else {
        setError(err.message || 'Failed to fetch billing stats');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!stats) return;
    setExporting(true);
    try {
      const exportData = [
        {
          Metric: t["admin.billing.totalRequests"] || "Total Requests",
          Value: stats.totalRequests,
        },
        {
          Metric: t["admin.billing.storageUsed"] || "Storage Used",
          Value: stats.totalStorageUsed,
        },
        ...stats.usageByTool.map(tool => ({
          Metric: `Tool: ${tool.tool}`,
          Value: tool.count,
        })),
      ];
      exportToCSV(exportData, `billing_stats_${new Date().toISOString().split("T")[0]}`);
      toast.success("Billing stats exported to CSV");
    } catch {
      toast.error("Failed to export billing stats");
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = () => {
    if (!stats) return;
    setExporting(true);
    try {
      const exportData = [
        {
          Metric: t["admin.billing.totalRequests"] || "Total Requests",
          Value: stats.totalRequests,
        },
        {
          Metric: t["admin.billing.storageUsed"] || "Storage Used",
          Value: stats.totalStorageUsed,
        },
        ...stats.usageByTool.map(tool => ({
          Metric: `Tool: ${tool.tool}`,
          Value: tool.count,
        })),
      ];
      exportToXLSX(exportData, `billing_stats_${new Date().toISOString().split("T")[0]}`, "Billing Stats");
      toast.success("Billing stats exported to XLSX");
    } catch {
      toast.error("Failed to export billing stats");
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
        <Button variant="outline" size="sm" onClick={fetchStats} className="mt-2">
          {t["admin.common.retry"] || "Retry"}
        </Button>
      </Alert>
    );
  }

  if (!stats) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <p className="text-gray-500 dark:text-gray-400">No data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Export Buttons */}
      <div className="flex justify-end gap-2">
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
      <div className="grid gap-4 md:grid-cols-2">
        <StatsCard
          title={t["admin.billing.totalRequests"] || "Total Requests"}
          value={stats.totalRequests}
          description={t["admin.billing.totalRequestsDesc"] || "All file processing requests"}
          icon={FileText}
        />
        <StatsCard
          title={t["admin.billing.storageUsed"] || "Storage Used"}
          value={stats.totalStorageUsed}
          description={t["admin.billing.storageUsedDesc"] || "Total storage across all files"}
          icon={HardDrive}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t["admin.billing.usageByTool"] || "Usage by Tool"}</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.usageByTool.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Tool</th>
                    <th className="text-right p-2">Total Requests</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.usageByTool.map((tool) => (
                    <tr key={tool.tool} className="border-b">
                      <td className="p-2 font-medium">{tool.tool}</td>
                      <td className="text-right p-2">{tool.count.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              {t["admin.billing.noToolUsage"] || "No tool usage data available yet."}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t["admin.billing.topUsers"] || "Top Users by Usage"}</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.topUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">User</th>
                    <th className="text-right p-2">Total Requests</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.topUsers.map((userStat, index) => (
                    <tr key={userStat.userId || index} className="border-b">
                      <td className="p-2 font-medium">
                        {userStat.user 
                          ? `${userStat.user.name || ''} ${userStat.user.lastName || ''}`.trim() || userStat.user.email
                          : 'Unknown User'}
                      </td>
                      <td className="text-right p-2">{userStat.count.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              {t["admin.billing.noTopUsers"] || "No top users data available yet."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}







