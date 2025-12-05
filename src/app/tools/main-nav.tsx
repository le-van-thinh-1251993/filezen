"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown } from "lucide-react";

import { cn } from "@/lib/utils";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges";
import { toolCategories } from "@/lib/tools-data";

export function MainNav() {
  const pathname = usePathname();

  return (
    <div className="mr-4 hidden md:flex">
      <Link href="/" className="mr-6 flex items-center space-x-2">
        {/* <Icons.logo className="h-6 w-6" /> */}
        <span className="hidden font-bold sm:inline-block">MultiTool</span>
      </Link>
      <nav className="flex flex-col space-y-2 w-full">
        {toolCategories.map((category) => (
          <div key={category.id}>
            <h4 className="px-3 py-2 text-sm font-semibold text-muted-foreground">
              {category.name}
            </h4>
            <div className="flex flex-col space-y-1">
              {category.tools.map((tool) => {
                const isActive = pathname === tool.href;
                return (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className={cn(
                      "group flex items-center justify-between rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                      isActive ? "bg-accent" : "transparent"
                    )}
                  >
                    <div className="flex items-center">
                      {/* Icon with colored background - consistent with tool card */}
                      <div
                        className="mr-3 flex h-7 w-7 items-center justify-center rounded-[10px]"
                        style={{ backgroundColor: `${(category as any).color}20` }}
                      >
                        <tool.icon
                          className="h-4 w-4"
                          style={{ color: (category as any).color }}
                        />
                      </div>
                      <span>{tool.name}</span>
                    </div>

                    {/* Badges - consistent with tool card */}
                    <div className="flex items-center gap-2">
                      {(tool as any).badge && (
                        <ToolBadge>{(tool as any).badge}</ToolBadge>
                      )}
                      {(tool as any).isPremium && (
                        <PremiumBadge />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}