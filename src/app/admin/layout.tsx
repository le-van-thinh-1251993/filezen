import { AdminLayoutWrapper } from "@/components/admin/admin-layout-wrapper";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Use client component wrapper to check pathname and handle login page
  return <AdminLayoutWrapper>{children}</AdminLayoutWrapper>;
}






