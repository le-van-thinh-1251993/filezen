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
import { Badge } from "@/components/ui/badge";
import { Loader2, Shield, User, Crown, Download } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

export function UsersTable() {
  const { t } = useLanguage();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [exporting, setExporting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?page=${page}&limit=50`, {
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
        console.error("Failed to fetch users:", {
          status: res.status,
          statusText: res.statusText,
          errorData,
        });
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
      console.log("Users API response:", {
        success: data.success,
        hasData: !!data.data,
        usersCount: data.data?.users?.length || 0,
        pagination: data.data?.pagination,
        fullResponse: data,
      });
      
      if (data.success && data.data) {
        const usersList = Array.isArray(data.data.users) ? data.data.users : [];
        setUsers(usersList);
        setTotalPages(data.data.pagination?.totalPages || 1);
        console.log(`Loaded ${usersList.length} users`);
      } else {
        console.error("API returned unsuccessful response:", data);
        toast.error(data.error?.message || "Failed to load users");
        setUsers([]);
        setTotalPages(1);
      }
    } catch (error: any) {
      console.error("Error fetching users:", error);
      toast.error(error?.message || "Failed to load users");
      setUsers([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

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
      // Fetch all users for export
      const res = await fetch(`/api/admin/users?page=1&limit=10000`, {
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
      // Fetch all users for export
      const res = await fetch(`/api/admin/users?page=1&limit=10000`, {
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
        <div className="flex items-center justify-between">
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

