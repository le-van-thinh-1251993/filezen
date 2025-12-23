import { FeatureFlags } from "@/components/admin/feature-flags";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminFeaturesPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.features.title"
        descriptionKey="admin.features.description"
      />
      <FeatureFlags />
    </div>
  );
}






