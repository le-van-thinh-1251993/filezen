"use client";

import { LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface AdminHeaderProps {
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export function AdminHeader({ user }: AdminHeaderProps) {
  const router = useRouter();
  const { t } = useLanguage();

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

  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {t["admin.header.title"] || "Admin Dashboard"}
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {user.email} • {user.role}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/">
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <Home className="h-4 w-4" />
              {t["admin.header.backToTools"] || "Back to Tools"}
            </Button>
          </Link>
          <LanguageSwitcher />
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            {t["admin.header.logout"] || "Logout"}
          </Button>
        </div>
      </div>
    </header>
  );
}

