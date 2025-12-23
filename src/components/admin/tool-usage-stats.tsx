"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Download } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";

interface ToolStats {
  tool: string;
  count: number;
  success: number;
  failed: number;
  avgProcessingTime: number;
}

export function ToolUsageStats() {
  const { t } = useLanguage();
  const [stats, setStats] = useState<ToolStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const res = await fetch('/api/admin/stats', {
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
      } else {
        setError(data.error || 'Failed to fetch stats');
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
  }, []);

  const handleExportCSV = () => {
    setExporting(true);
    try {
      // Mock data for export
      const exportData = stats.length > 0 ? stats.map((stat) => ({
        Tool: stat.tool,
        "Total Requests": stat.count,
        "Success": stat.success,
        "Failed": stat.failed,
        "Avg Processing Time (ms)": stat.avgProcessingTime,
      })) : [
        {
          Tool: "No data available",
          "Total Requests": 0,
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
        "Total Requests": stat.count,
        "Success": stat.success,
        "Failed": stat.failed,
        "Avg Processing Time (ms)": stat.avgProcessingTime,
      })) : [
        {
          Tool: "No data available",
          "Total Requests": 0,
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
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t["admin.stats.title"] || "Tool Usage Breakdown"}</CardTitle>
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
          </div>
        </CardHeader>
        <CardContent>
          {stats.length > 0 ? (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Tool</th>
                      <th className="text-right p-2">Total Requests</th>
                      <th className="text-right p-2">Success</th>
                      <th className="text-right p-2">Failed</th>
                      <th className="text-right p-2">Avg Time (ms)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((stat) => (
                      <tr key={stat.tool} className="border-b">
                        <td className="p-2 font-medium">{stat.tool}</td>
                        <td className="text-right p-2">{stat.count}</td>
                        <td className="text-right p-2 text-green-600">{stat.success}</td>
                        <td className="text-right p-2 text-red-600">{stat.failed}</td>
                        <td className="text-right p-2">{stat.avgProcessingTime.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">
              No tool usage statistics available yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}






