import { SystemStatus } from "@/components/admin/system-status";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminSystemPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.system.title"
        descriptionKey="admin.system.description"
      />
      <SystemStatus />
    </div>
  );
}






