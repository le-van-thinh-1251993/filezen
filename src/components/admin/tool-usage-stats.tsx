"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download, Calendar } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type DateRange = "today" | "week" | "month" | "year" | "all";
type UserRole = "all" | "user" | "premium" | "admin" | "super_admin";

interface ToolStats {
  tool: string;
  count: number;
  success: number;
  failed: number;
  avgProcessingTime: number;
  byRole?: Record<string, number>;
}

export function ToolUsageStats() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<ToolStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>("all");
  const [userRole, setUserRole] = useState<UserRole>("all");
  
  const getDateRangeFilter = (range: DateRange): { start?: Date; end?: Date } => {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    switch (range) {
      case "today":
        return {
          start: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0),
          end,
        };
      case "week":
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        return { start: weekStart, end };
      case "month":
        return {
          start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
          end,
        };
      case "year":
        return {
          start: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0),
          end,
        };
      default:
        return {};
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const params = new URLSearchParams();
      if (dateRange !== "all") {
        const dateFilter = getDateRangeFilter(dateRange);
        if (dateFilter.start) {
          params.append("startDate", dateFilter.start.toISOString());
        }
        if (dateFilter.end) {
          params.append("endDate", dateFilter.end.toISOString());
        }
      }
      if (userRole !== "all") {
        params.append("userRole", userRole);
      }
      
      const res = await fetch(`/api/admin/stats?${params.toString()}`, {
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
      if (data.success && data.data?.stats) {
        setStats(data.data.stats);
        setError(null);
        // Log for debugging
        if (data.data.stats.length === 0) {
          console.log('No tool usage stats found - database may be empty');
        }
      } else {
        setError(data.error || 'Failed to fetch stats');
        setStats([]); // Set empty array on error
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('Request timeout. Please try again.');
      } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
        setError('Network error. Please check your connection.');
      } else {
        setError(err.message || 'Failed to fetch stats');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, userRole]);

  const handleExportCSV = () => {
    setExporting(true);
    try {
      // Mock data for export
      const exportData = stats.length > 0 ? stats.map((stat) => ({
        Tool: stat.tool,
        "Total Actions": stat.count,
        "Success": stat.success,
        "Failed": stat.failed,
        "Avg Processing Time (ms)": stat.avgProcessingTime,
      })) : [
        {
          Tool: "No data available",
          "Total Actions": 0,
          "Success": 0,
          "Failed": 0,
          "Avg Processing Time (ms)": 0,
        },
      ];
      exportToCSV(exportData, `tool_usage_stats_${new Date().toISOString().split("T")[0]}`);
      toast.success("Tool usage stats exported to CSV");
    } catch {
      toast.error("Failed to export stats");
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = () => {
    setExporting(true);
    try {
      // Mock data for export
      const exportData = stats.length > 0 ? stats.map((stat) => ({
        Tool: stat.tool,
        "Total Actions": stat.count,
        "Success": stat.success,
        "Failed": stat.failed,
        "Avg Processing Time (ms)": stat.avgProcessingTime,
      })) : [
        {
          Tool: "No data available",
          "Total Actions": 0,
          "Success": 0,
          "Failed": 0,
          "Avg Processing Time (ms)": 0,
        },
      ];
      exportToXLSX(exportData, `tool_usage_stats_${new Date().toISOString().split("T")[0]}`, "Tool Usage Stats");
      toast.success("Tool usage stats exported to XLSX");
    } catch {
      toast.error("Failed to export stats");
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
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-red-500 mb-4">{error}</p>
          <Button variant="outline" onClick={fetchStats}>
            {t["admin.common.retry"] || "Retry"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <CardTitle>{t["admin.stats.title"] || "Tool Usage Breakdown"}</CardTitle>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={dateRange} onValueChange={(v) => setDateRange(v as DateRange)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t["admin.dashboard.filter.all"] || "All Time"}</SelectItem>
                  <SelectItem value="today">{t["admin.dashboard.filter.today"] || "Today"}</SelectItem>
                  <SelectItem value="week">{t["admin.dashboard.filter.week"] || "This Week"}</SelectItem>
                  <SelectItem value="month">{t["admin.dashboard.filter.month"] || "This Month"}</SelectItem>
                  <SelectItem value="year">{t["admin.dashboard.filter.year"] || "This Year"}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={userRole} onValueChange={(v) => setUserRole(v as UserRole)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t["admin.stats.filter.allUsers"] || "All Users"}</SelectItem>
                  <SelectItem value="user">{t["admin.stats.filter.user"] || "User"}</SelectItem>
                  <SelectItem value="premium">{t["admin.stats.filter.premium"] || "Premium"}</SelectItem>
                  <SelectItem value="admin">{t["admin.stats.filter.admin"] || "Admin"}</SelectItem>
                  <SelectItem value="super_admin">{t["admin.stats.filter.superAdmin"] || "Super Admin"}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                disabled={exporting || stats.length === 0}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {exporting ? t["admin.export.exporting"] || "Exporting..." : t["admin.export.csv"] || "Export CSV"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportXLSX}
                disabled={exporting || stats.length === 0}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {exporting ? t["admin.export.exporting"] || "Exporting..." : t["admin.export.xlsx"] || "Export XLSX"}
              </Button>
            </div>
        </CardHeader>
        <CardContent>
          {stats.length > 0 ? (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">{t["admin.stats.table.tool"] || "Tool"}</th>
                      <th className="text-right p-2">{t["admin.stats.table.totalActions"] || "Total Actions"}</th>
                      <th className="text-right p-2">{t["admin.stats.table.success"] || "Success"}</th>
                      <th className="text-right p-2">{t["admin.stats.table.failed"] || "Failed"}</th>
                      <th className="text-right p-2">{t["admin.stats.table.avgTime"] || "Avg Time (ms)"}</th>
                      {userRole === "all" && <th className="text-right p-2">{t["admin.stats.table.byRole"] || "By Role"}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((stat) => (
                      <tr key={stat.tool} className="border-b">
                        <td className="p-2 font-medium">{stat.tool}</td>
                        <td className="text-right p-2">{stat.count.toLocaleString()}</td>
                        <td className="text-right p-2 text-green-600">{stat.success.toLocaleString()}</td>
                        <td className="text-right p-2 text-red-600">{stat.failed.toLocaleString()}</td>
                        <td className="text-right p-2">{stat.avgProcessingTime.toLocaleString()}</td>
                        {userRole === "all" && stat.byRole && (
                          <td className="text-right p-2 text-xs text-muted-foreground">
                            {Object.entries(stat.byRole).map(([role, count]) => (
                              <div key={role}>{role}: {count.toLocaleString()}</div>
                            ))}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              {t["admin.stats.noData"] || "No tool usage statistics available yet."}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}







