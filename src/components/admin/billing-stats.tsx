"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatsCard } from "./stats-card";
import { FileText, HardDrive, Download } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";
import { useState } from "react";

export function BillingStats() {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);
  
  // Mock data - would come from API
  const stats = {
    totalRequests: 4230123,
    totalStorageUsed: "1.2 TB",
    totalStorageBytes: 1200000000000,
  };

  const handleExportCSV = () => {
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
      ];
      exportToXLSX(exportData, `billing_stats_${new Date().toISOString().split("T")[0]}`, "Billing Stats");
      toast.success("Billing stats exported to XLSX");
    } catch {
      toast.error("Failed to export billing stats");
    } finally {
      setExporting(false);
    }
  };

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
          <p className="text-gray-500 dark:text-gray-400">
            {t["admin.billing.usageByToolDesc"] || "Tool usage breakdown will be displayed here. Requires API implementation."}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t["admin.billing.topUsers"] || "Top Users by Usage"}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 dark:text-gray-400">
            {t["admin.billing.topUsersDesc"] || "Top users list will be displayed here. Requires API implementation."}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}






