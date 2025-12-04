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

export function MainNav() {
  return (
    <NavigationMenu className="hidden lg:flex">
      <NavigationMenuList>
        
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
                  >
                    {/* Mô tả ngắn (nếu có) */}
                    {(tool as any).description || "Online tool to process your files."}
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
const ListItem = ({ className, title, children, icon: Icon, href, ...props }: any) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <Link
          href={href}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground group",
            className
          )}
          {...props}
        >
          <div className="flex items-center gap-2 text-sm font-bold leading-none text-foreground group-hover:text-blue-600 transition-colors">
            {Icon ? <Icon className="h-4 w-4" /> : <Code className="h-4 w-4" />}
            {title}
          </div>
          <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1">
            {children}
          </p>
        </Link>
      </NavigationMenuLink>
    </li>
  );
};