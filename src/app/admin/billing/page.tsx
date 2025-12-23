import { BillingStats } from "@/components/admin/billing-stats";
import { AdminPageHeader } from "@/components/admin/admin-page-header";

export default async function AdminBillingPage() {
  // Admin session is checked in AdminLayoutWrapper
  return (
    <div className="space-y-6">
      <AdminPageHeader
        titleKey="admin.billing.title"
        descriptionKey="admin.billing.description"
      />
      <BillingStats />
    </div>
  );
}






