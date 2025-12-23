"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle, XCircle, Download, Loader2 } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX } from "@/lib/export-utils";
import { toast } from "sonner";
import { useState, useEffect } from "react";

export function SystemStatus() {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);
  const [systemHealth, setSystemHealth] = useState<{
    database: "healthy" | "warning" | "critical";
    queue: "healthy" | "warning" | "critical";
    storage: "healthy" | "warning" | "critical";
    api: "healthy" | "warning" | "critical";
  }>({
    database: "healthy",
    queue: "healthy",
    storage: "healthy",
    api: "healthy",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSystemStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const res = await fetch('/api/admin/system', {
        credentials: 'include',
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError('Unauthorized. Please login again.');
          return;
        }
        throw new Error(`Failed to fetch system status: ${res.status}`);
      }
      
      const data = await res.json();
      if (data.success && data.data) {
        setSystemHealth(data.data);
      } else {
        setError(data.error || 'Failed to fetch system status');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        setError('Request timeout. Please try again.');
      } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
        setError('Network error. Please check your connection.');
      } else {
        setError(err.message || 'Failed to fetch system status');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSystemStatus();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchSystemStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleExportCSV = () => {
    setExporting(true);
    try {
      const exportData = [
        {
          Component: t["admin.system.database"] || "Database",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.queueWorkers"] || "Queue Workers",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.storage"] || "Storage",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.apiResponse"] || "API Response",
          Status: t["admin.system.healthy"] || "Healthy",
        },
      ];
      exportToCSV(exportData, `system_status_${new Date().toISOString().split("T")[0]}`);
      toast.success("System status exported to CSV");
    } catch {
      toast.error("Failed to export system status");
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = () => {
    setExporting(true);
    try {
      const exportData = [
        {
          Component: t["admin.system.database"] || "Database",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.queueWorkers"] || "Queue Workers",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.storage"] || "Storage",
          Status: t["admin.system.healthy"] || "Healthy",
        },
        {
          Component: t["admin.system.apiResponse"] || "API Response",
          Status: t["admin.system.healthy"] || "Healthy",
        },
      ];
      exportToXLSX(exportData, `system_status_${new Date().toISOString().split("T")[0]}`, "System Status");
      toast.success("System status exported to XLSX");
    } catch {
      toast.error("Failed to export system status");
    } finally {
      setExporting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "healthy") {
      return (
        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          {t["admin.system.healthy"] || "Healthy"}
        </Badge>
      );
    } else if (status === "warning") {
      return (
        <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
          <AlertCircle className="h-3 w-3 mr-1" />
          {t["admin.system.warning"] || "Warning"}
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
          <XCircle className="h-3 w-3 mr-1" />
          {t["admin.system.critical"] || "Critical"}
        </Badge>
      );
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
          <Button variant="outline" onClick={fetchSystemStatus}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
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
        <Card>
        <CardHeader>
          <CardTitle>{t["admin.system.database"] || "Database"}</CardTitle>
        </CardHeader>
        <CardContent>
          {getStatusBadge(systemHealth.database)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t["admin.system.queueWorkers"] || "Queue Workers"}</CardTitle>
        </CardHeader>
        <CardContent>
          {getStatusBadge(systemHealth.queue)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t["admin.system.storage"] || "Storage"}</CardTitle>
        </CardHeader>
        <CardContent>
          {getStatusBadge(systemHealth.storage)}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t["admin.system.apiResponse"] || "API Response"}</CardTitle>
        </CardHeader>
        <CardContent>
          {getStatusBadge(systemHealth.api)}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}






