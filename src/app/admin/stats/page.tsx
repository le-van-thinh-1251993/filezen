import { ToolUsageStats } from "@/components/admin/tool-usage-stats";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminStatsPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.stats.title"
        descriptionKey="admin.stats.description"
      />
      <ToolUsageStats />
    </div>
  );
}






