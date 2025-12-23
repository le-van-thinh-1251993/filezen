"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export function AdminLayoutWrapper({ children }: AdminLayoutWrapperProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isChecking, setIsChecking] = useState(true);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      setIsChecking(false);
      return;
    }

    // Check admin session on client side
    const checkSession = async () => {
      setIsChecking(true);
      try {
        const res = await fetch("/api/admin/check-session", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          
          // Check if response has error field
          if (data.error) {
            const returnUrl = encodeURIComponent(pathname);
            router.push(`/admin/login?returnUrl=${returnUrl}`);
            return;
          }
          
          if (data.success && data.data?.authenticated && data.data?.user) {
            setUser(data.data.user);
            setLoading(false);
          } else {
            // Redirect to login
            const returnUrl = encodeURIComponent(pathname);
            router.push(`/admin/login?returnUrl=${returnUrl}`);
            return;
          }
        } else {
          // Redirect to login
          const returnUrl = encodeURIComponent(pathname);
          router.push(`/admin/login?returnUrl=${returnUrl}`);
          return;
        }
      } catch {
        // Redirect to login
        const returnUrl = encodeURIComponent(pathname);
        router.push(`/admin/login?returnUrl=${returnUrl}`);
        return;
      } finally {
        setIsChecking(false);
      }
    };

    checkSession();
  }, [pathname, isLoginPage, router]);

  // If login page, just render children without layout
  if (isLoginPage) {
    return <>{children}</>;
  }

  // If checking or loading, show loading state
  if (isChecking || loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-500 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  // Render admin layout
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-admin-layout>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Main Content */}
        <div className="flex flex-1 flex-col md:ml-64">
          {/* Header */}
          <AdminHeader user={user} />

          {/* Page Content */}
          <main className="flex-1 bg-gray-50 dark:bg-gray-900 p-6">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}






