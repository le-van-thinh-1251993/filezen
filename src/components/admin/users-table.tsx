"use client";

import { useEffect, useState, useRef } from "react";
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
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, User, Crown, Download, Search, Calendar, X } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/components/language-context";
import { exportToCSV, exportToXLSX, formatDateForExport } from "@/lib/export-utils";

interface User {
  id: string;
  email: string;
  role: string;
  name: string | null;
  lastName: string | null;
  country: string | null;
  timezone: string | null;
  locale: string;
  createdAt: string;
  updatedAt: string;
  oauthAccounts: Array<{
    id: string;
    provider: string;
    email: string | null;
    name: string | null;
  }>;
  _count: {
    files: number;
    jobs: number;
    sessions: number;
    oauthAccounts: number;
  };
}

type DateRange = "today" | "week" | "month" | "year" | "all";
type RoleFilter = "all" | "user" | "premium" | "admin" | "super_admin";

export function UsersTable() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRange>("all");
  const searchInputRef = useRef<HTMLInputElement>(null);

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

  const fetchUsers = async (isSearch = false) => {
    if (isSearch) {
      setSearching(true);
    } else {
      setLoading(true);
    }
    try {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("limit", "50");
      
      if (roleFilter !== "all") {
        params.append("role", roleFilter);
      }
      
      if (debouncedSearchQuery.trim()) {
        params.append("search", debouncedSearchQuery.trim());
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
      
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: "include",
      });
      
      if (!res.ok) {
        let errorData: any = {};
        try {
          const text = await res.text();
          errorData = text ? JSON.parse(text) : {};
        } catch {
          errorData = { error: { message: `HTTP ${res.status}` } };
        }
        toast.error(
          errorData.error?.message || 
          errorData.message || 
          `Failed to load users (${res.status})`
        );
        setUsers([]);
        setTotalPages(1);
        return;
      }
      
      const data = await res.json();
      
      if (data.success && data.data) {
        const usersList = Array.isArray(data.data.users) ? data.data.users : [];
        setUsers(usersList);
        setTotalPages(data.data.pagination?.totalPages || 1);
      } else {
        toast.error(data.error?.message || "Failed to load users");
        setUsers([]);
        setTotalPages(1);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to load users";
      toast.error(errorMessage);
      setUsers([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
      setSearching(false);
      // Keep focus on search input after search completes
      if (isSearch && searchInputRef.current) {
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }
    }
  };

  // Debounce search query - longer delay to avoid flickering
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 800); // Wait 800ms after user stops typing

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPage(1); // Reset to first page when filters change
  }, [roleFilter, debouncedSearchQuery, dateRange]);

  // Track previous values to detect what changed
  const prevFiltersRef = useRef<{ page: number; roleFilter: RoleFilter; debouncedSearchQuery: string; dateRange: DateRange } | null>(null);
  
  useEffect(() => {
    // Check if only search query changed (not page/role/date)
    const isSearchChange = prevFiltersRef.current !== null &&
      prevFiltersRef.current.debouncedSearchQuery !== debouncedSearchQuery &&
      prevFiltersRef.current.page === page &&
      prevFiltersRef.current.roleFilter === roleFilter &&
      prevFiltersRef.current.dateRange === dateRange;
    
    // Update ref
    prevFiltersRef.current = { page, roleFilter, debouncedSearchQuery, dateRange };
    
    fetchUsers(isSearchChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, roleFilter, debouncedSearchQuery, dateRange]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId, role: newRole }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Role updated successfully");
        fetchUsers();
      } else {
        toast.error(data.error?.message || "Failed to update role");
      }
    } catch {
      toast.error("Failed to update role");
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "super_admin":
        return <Crown className="h-4 w-4 text-yellow-500" />;
      case "admin":
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <User className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
      admin: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      user: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
    };
    return (
      <Badge className={colors[role] || colors.user}>{role}</Badge>
    );
  };

  const handleExportCSV = async () => {
    setExporting(true);
    try {
      // Build export params with current filters
      const params = new URLSearchParams();
      params.append("page", "1");
      params.append("limit", "10000");
      
      if (roleFilter !== "all") {
        params.append("role", roleFilter);
      }
      
      if (debouncedSearchQuery.trim()) {
        params.append("search", debouncedSearchQuery.trim());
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
      
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        const exportData = data.data.users.map((user: User) => ({
          Email: user.email,
          Name: user.name || user.lastName ? `${user.name || ""} ${user.lastName || ""}`.trim() : "-",
          Role: user.role,
          Country: user.country || "-",
          Timezone: user.timezone || "-",
          "Auth Method": user._count.oauthAccounts > 0
            ? user.oauthAccounts.map(acc => acc.provider).join(", ")
            : "Email",
          Files: user._count.files,
          Jobs: user._count.jobs,
          Sessions: user._count.sessions,
          "OAuth Accounts": user._count.oauthAccounts,
          Locale: user.locale,
          "Joined Date": formatDateForExport(user.createdAt),
          "Last Updated": formatDateForExport(user.updatedAt),
        }));
        exportToCSV(exportData, `users_${new Date().toISOString().split("T")[0]}`);
        toast.success("Users exported to CSV");
      }
      } catch {
        toast.error("Failed to export users");
      } finally {
      setExporting(false);
    }
  };

  const handleExportXLSX = async () => {
    setExporting(true);
    try {
      // Build export params with current filters
      const params = new URLSearchParams();
      params.append("page", "1");
      params.append("limit", "10000");
      
      if (roleFilter !== "all") {
        params.append("role", roleFilter);
      }
      
      if (debouncedSearchQuery.trim()) {
        params.append("search", debouncedSearchQuery.trim());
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
      
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: "include",
      });
      const data = await res.json();
      if (data.success) {
        const exportData = data.data.users.map((user: User) => ({
          Email: user.email,
          Name: user.name || user.lastName ? `${user.name || ""} ${user.lastName || ""}`.trim() : "-",
          Role: user.role,
          Country: user.country || "-",
          Timezone: user.timezone || "-",
          "Auth Method": user._count.oauthAccounts > 0
            ? user.oauthAccounts.map(acc => acc.provider).join(", ")
            : "Email",
          Files: user._count.files,
          Jobs: user._count.jobs,
          Sessions: user._count.sessions,
          "OAuth Accounts": user._count.oauthAccounts,
          Locale: user.locale,
          "Joined Date": formatDateForExport(user.createdAt),
          "Last Updated": formatDateForExport(user.updatedAt),
        }));
        exportToXLSX(exportData, `users_${new Date().toISOString().split("T")[0]}`, "Users");
        toast.success("Users exported to XLSX");
      }
      } catch {
        toast.error("Failed to export users");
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
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <CardTitle>{t["admin.users.title"] || "All Users"}</CardTitle>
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
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder={t["admin.users.searchPlaceholder"] || "Search by email or name..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-8"
                disabled={loading && !searching}
              />
              {searching && (
                <Loader2 className="absolute right-8 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
              )}
              {searchQuery && !searching && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as RoleFilter)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t["admin.users.filter.allRoles"] || "All Roles"}</SelectItem>
              <SelectItem value="user">{t["admin.users.filter.user"] || "User"}</SelectItem>
              <SelectItem value="premium">{t["admin.users.filter.premium"] || "Premium"}</SelectItem>
              <SelectItem value="admin">{t["admin.users.filter.admin"] || "Admin"}</SelectItem>
              <SelectItem value="super_admin">{t["admin.users.filter.superAdmin"] || "Super Admin"}</SelectItem>
            </SelectContent>
          </Select>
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
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t["admin.users.email"] || "Email"}</TableHead>
                <TableHead>{t["admin.users.name"] || "Name"}</TableHead>
                <TableHead>{t["admin.users.role"] || "Role"}</TableHead>
                <TableHead>{t["admin.users.country"] || "Country"}</TableHead>
                <TableHead>{t["admin.users.authMethod"] || "Auth"}</TableHead>
                <TableHead>{t["admin.users.files"] || "Files"}</TableHead>
                <TableHead>{t["admin.users.jobs"] || "Jobs"}</TableHead>
                <TableHead>{t["admin.users.sessions"] || "Sessions"}</TableHead>
                <TableHead>{t["admin.users.joined"] || "Joined"}</TableHead>
                <TableHead>{t["admin.users.actions"] || "Actions"}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-gray-500">
                    {t["admin.users.noUsers"] || "No users found"}
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const fullName = user.name || user.lastName
                    ? `${user.name || ""} ${user.lastName || ""}`.trim()
                    : "-";
                  const authMethod = user._count.oauthAccounts > 0
                    ? user.oauthAccounts.map(acc => acc.provider).join(", ")
                    : "Email";
                  
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.email}</TableCell>
                      <TableCell>{fullName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getRoleIcon(user.role)}
                          {getRoleBadge(user.role)}
                        </div>
                      </TableCell>
                      <TableCell>{user.country || "-"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {authMethod}
                        </Badge>
                      </TableCell>
                      <TableCell>{user._count.files}</TableCell>
                      <TableCell>{user._count.jobs}</TableCell>
                      <TableCell>{user._count.sessions}</TableCell>
                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={user.role}
                          onValueChange={(value) => handleRoleChange(user.id, value)}
                          disabled={user.role === "super_admin"}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="user">user</SelectItem>
                            <SelectItem value="admin">admin</SelectItem>
                            <SelectItem value="super_admin">super_admin</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })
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







