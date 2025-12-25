"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Download, Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX, formatDateForExport } from "@/lib/export-utils";
import { toast } from "sonner";

type DateRange = "today" | "week" | "month" | "year" | "all";

interface AuditLog {
  id: string;
  userId: string | null;
  userEmail: string | null;
  action: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export function AuditLogTable() {
  const { t } = useLanguage();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterAction, setFilterAction] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange>("all");
  const [exporting, setExporting] = useState(false);
  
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

  const fetchLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "50",
      });
      if (filterAction !== "all") {
        params.append("action", filterAction);
      }
      if (dateRange !== "all") {
        const dateFilter = getDateRangeFilter(dateRange);
        if (dateFilter.start) {
          params.append("startDate", dateFilter.start.toISOString());
        }
        if (dateFilter.end) {
          params.append("endDate", dateFilter.end.toISOString());
        }
      }

      const res = await fetch(`/api/admin/audit-logs?${params}`, {
        credentials: "include",
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          setError('Unauthorized. Please login again.');
          return;
        }
        throw new Error(`Failed to fetch audit logs: ${res.status}`);
      }
      
      const data = await res.json();
      if (data.success) {
        setLogs(data.data.logs || []);
        setTotalPages(data.data.pagination?.totalPages || 1);
        setError(null);
      } else {
        setError(data.error || 'Failed to fetch audit logs');
        setLogs([]);
        setTotalPages(1);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timeout. Please try again.');
        } else if (err.name === 'TypeError' || err.message === 'Failed to fetch') {
          setError('Network error. Please check your connection.');
        } else {
          setError(err.message || 'Failed to fetch audit logs');
        }
      } else {
        setError('Failed to fetch audit logs');
      }
      setLogs([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filterAction, dateRange]);

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "10000",
      });
      if (filterAction !== "all") {
        params.append("action", filterAction);
      }
      if (dateRange !== "all") {
        const dateFilter = getDateRangeFilter(dateRange);
        if (dateFilter.start) {
          params.append("startDate", dateFilter.start.toISOString());
        }
        if (dateFilter.end) {
          params.append("endDate", dateFilter.end.toISOString());
        }
      }

      const res = await fetch(`/api/admin/audit-logs?${params}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        const exportData = data.data.logs.map((log: AuditLog) => ({
          Time: formatDateForExport(log.createdAt),
          User: log.userEmail || "System",
          Action: log.action,
          Details: log.metadata ? JSON.stringify(log.metadata).substring(0, 200) : "-",
        }));
        exportToCSV(exportData, `audit_logs_${new Date().toISOString().split("T")[0]}`);
        toast.success("Audit logs exported to CSV");
      }
    } catch {
      toast.error("Failed to export audit logs");
    } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        page: "1",
        limit: "10000",
      });
      if (filterAction !== "all") {
        params.append("action", filterAction);
      }

      const res = await fetch(`/api/admin/audit-logs?${params}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        const exportData = data.data.logs.map((log: AuditLog) => ({
          Time: formatDateForExport(log.createdAt),
          User: log.userEmail || "System",
          Action: log.action,
          Details: log.metadata ? JSON.stringify(log.metadata).substring(0, 200) : "-",
        }));
        exportToXLSX(exportData, `audit_logs_${new Date().toISOString().split("T")[0]}`, "Audit Logs");
        toast.success("Audit logs exported to XLSX");
      }
    } catch {
      toast.error("Failed to export audit logs");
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
          <Button variant="outline" onClick={fetchLogs}>
            {t["admin.common.retry"] || "Retry"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <CardTitle>{t["admin.audit.title"] || "Audit Logs"}</CardTitle>
          <div className="flex gap-2">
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
            </div>
            <Select value={filterAction} onValueChange={setFilterAction}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t["admin.audit.allActions"] || "All Actions"}</SelectItem>
                <SelectItem value="LOGIN">Login</SelectItem>
                <SelectItem value="LOGOUT">Logout</SelectItem>
                <SelectItem value="CHANGE_ROLE">Change Role</SelectItem>
                <SelectItem value="UPLOAD_FILE">Upload File</SelectItem>
                <SelectItem value="PROCESS_FILE">Process File</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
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
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t["admin.audit.time"] || "Time"}</TableHead>
                <TableHead>{t["admin.audit.user"] || "User"}</TableHead>
                <TableHead>{t["admin.audit.action"] || "Action"}</TableHead>
                <TableHead>{t["admin.audit.details"] || "Details"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length > 0 ? (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-sm">
                      {new Date(log.createdAt).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.userEmail || "System"}
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                        {log.action}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                      {log.metadata ? JSON.stringify(log.metadata).substring(0, 100) : "-"}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No audit logs found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              {t["admin.common.previous"] || "Previous"}
            </Button>
            <span className="text-sm text-gray-500">
              {t["admin.common.page"] || "Page"} {page} {t["admin.common.of"] || "of"} {totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              {t["admin.common.next"] || "Next"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}







