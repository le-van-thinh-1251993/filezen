import { AuditLogTable } from "@/components/admin/audit-log-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminAuditLogPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.audit.title"
        descriptionKey="admin.audit.description"
      />
      <AuditLogTable />
    </div>
  );
}






