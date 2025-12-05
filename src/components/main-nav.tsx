"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { toolCategories } from "@/lib/tools-data"; 
import { Code } from "lucide-react";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges"; // Import badges

export function MainNav() {
  return (
    <NavigationMenu className="hidden lg:flex">
      <NavigationMenuList>

        {/* Thêm link đến trang All Tools */}
        <NavigationMenuItem>
          <Link href="/tools" legacyBehavior passHref>
            <NavigationMenuLink className={cn(navigationMenuTriggerStyle(), "bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide")}>
              All Tools
            </NavigationMenuLink>
          </Link>
        </NavigationMenuItem>
        
        {/* Lặp qua các nhóm (PDF, Image, Word...) */}
        {toolCategories.map((category) => (
          <NavigationMenuItem key={category.id}>
            {/* Tên nhóm (Ví dụ: PDF Tools) */}
            <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide">
              {category.name}
            </NavigationMenuTrigger>

            {/* Nội dung sổ xuống (Dropdown) */}
            <NavigationMenuContent>
              <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {/* Lặp qua các công cụ lẻ trong nhóm */}
                {category.tools.map((tool) => (
                  <ListItem
                    key={tool.name}
                    title={tool.name}
                    href={tool.href}
                    icon={tool.icon || category.icon} // Dùng icon của tool hoặc icon nhóm
                    isNew={tool.isNew} // Pass isNew directly
                    isPremium={tool.isPremium} // Pass isPremium directly
                  >
                    {/* Mô tả ngắn (nếu có) */}
                    {tool.description || "Online tool to process your files."}
                  </ListItem>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}

      </NavigationMenuList>
    </NavigationMenu>
  );
}

// Component con để hiển thị từng dòng trong menu
const ListItem = ({ className, title, children, icon: Icon, href, ...props }: {
  className?: string;
  title: string;
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  isNew?: boolean; // Add isNew prop
  isPremium?: boolean; // Add isPremium prop
}) => {
  // isNew and isPremium are now directly available
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          className={cn("group flex items-start gap-4 rounded-lg p-3 text-sm transition-colors hover:bg-muted/50", className)}
          {...props}
        >
          {/* --- ICON CONTAINER (Synced with Homepage) --- */}
          <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary transition-colors duration-300">
            {Icon ? (
              <Icon className="h-5 w-5 text-primary group-hover:text-primary-foreground transition-colors" />
            ) : (
              <Code className="h-5 w-5 text-primary group-hover:text-primary-foreground transition-colors" />
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center justify-between">
              <div className="font-bold text-foreground group-hover:text-primary transition-colors">
                {title}
              </div>
              <div className="flex items-center gap-1">
                {isNew && <ToolBadge>New</ToolBadge>}
                {isPremium && <PremiumBadge />}
              </div>
            </div>
            <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1">{children}</p>
          </div>
        </Link>
      </NavigationMenuLink>
    </li>
  );
};