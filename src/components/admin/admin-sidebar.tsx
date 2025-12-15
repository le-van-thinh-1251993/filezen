"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BarChart3,
  Users,
  Server,
  ListChecks,
  Flag,
  CreditCard,
  Activity,
  Menu,
  X,
  Home,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/components/language-context";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const navigation = [
  { nameKey: "admin.nav.dashboard", href: "/admin", icon: LayoutDashboard },
  { nameKey: "admin.nav.stats", href: "/admin/stats", icon: BarChart3 },
  { nameKey: "admin.nav.users", href: "/admin/users", icon: Users },
  { nameKey: "admin.nav.system", href: "/admin/system", icon: Server },
  { nameKey: "admin.nav.queue", href: "/admin/queue-monitoring", icon: Activity },
  { nameKey: "admin.nav.auditLog", href: "/admin/audit-log", icon: ListChecks },
  { nameKey: "admin.nav.features", href: "/admin/features", icon: Flag },
  { nameKey: "admin.nav.billing", href: "/admin/billing", icon: CreditCard },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const handleLogout = async () => {
    try {
      // Logout from admin session
      await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
      // Redirect to home page
      router.push("/");
    } catch (error) {
      console.error("Admin logout error:", error);
      // Still redirect even if API call fails
      router.push("/");
    }
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    if (isMobile && isOpen) {
      const handleClickOutside = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!target.closest(".admin-sidebar") && !target.closest(".admin-sidebar-toggle")) {
          setIsOpen(false);
        }
      };
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [isMobile, isOpen]);

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        className="admin-sidebar-toggle fixed top-4 left-4 z-50 md:hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-2 shadow-lg"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        {isOpen ? (
          <X className="h-6 w-6 text-gray-700 dark:text-gray-300" />
        ) : (
          <Menu className="h-6 w-6 text-gray-700 dark:text-gray-300" />
        )}
      </button>

      {/* Overlay for mobile */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "admin-sidebar bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-40",
          "transition-transform duration-300 ease-in-out",
          isMobile
            ? `fixed inset-y-0 left-0 w-64 ${
                isOpen ? "translate-x-0" : "-translate-x-full"
              }`
            : "hidden md:flex md:w-64 md:flex-col md:fixed md:top-0 md:bottom-0 md:left-0"
        )}
      >
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <div className="flex items-center justify-between flex-shrink-0 px-4 mb-8">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              {t["admin.title"] || "Super Admin"}
            </h1>
            {isMobile && (
              <button
                onClick={() => setIsOpen(false)}
                className="md:hidden p-1 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <X className="h-5 w-5 text-gray-700 dark:text-gray-300" />
              </button>
            )}
          </div>
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setIsOpen(false)}
                  className={cn(
                    "group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    isActive
                      ? "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  )}
                >
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0",
                      isActive
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-gray-400 group-hover:text-gray-500 dark:group-hover:text-gray-300"
                    )}
                  />
                  {t[item.nameKey] || item.nameKey}
                </Link>
              );
            })}
          </nav>

          {/* Controls Section - Below Menu */}
          <div className="px-2 pb-4 space-y-3 border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
            {/* Language Switcher */}
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {t["admin.sidebar.language"] || "Language"}
              </span>
              <LanguageSwitcher />
            </div>

            {/* Dark/Light Mode Toggle */}
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                {t["admin.sidebar.theme"] || "Theme"}
              </span>
              <ModeToggle />
            </div>

            {/* Back to Tools Button */}
            <Link href="/" onClick={() => isMobile && setIsOpen(false)}>
              <Button
                variant="outline"
                size="sm"
                className="w-full flex items-center justify-center gap-2"
              >
                <Home className="h-4 w-4" />
                {t["admin.header.backToTools"] || "Back to Tools"}
              </Button>
            </Link>

            {/* Logout Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4" />
              {t["admin.header.logout"] || "Logout"}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

