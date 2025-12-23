import { UsersTable } from "@/components/admin/users-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminUsersPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.users.title"
        descriptionKey="admin.users.description"
      />
      <UsersTable />
    </div>
  );
}






