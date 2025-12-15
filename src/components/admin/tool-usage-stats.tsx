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
  const [stats] = useState<ToolStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    // This would be replaced with API call
    // For now, showing structure
    setLoading(false);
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
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 dark:text-gray-400">
            Tool usage statistics will be displayed here. API endpoint needs to be implemented.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

