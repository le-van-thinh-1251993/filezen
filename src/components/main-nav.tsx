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
import { useLanguage } from "@/components/language-context";
import { ListItem } from "./main-nav-client"; // Import ListItem đã được tái cấu trúc

export function MainNav() {
  const { t } = useLanguage();
  return (
    <NavigationMenu className="hidden lg:flex">
      <NavigationMenuList>

        {/* Thêm link đến trang All Tools */}
        <NavigationMenuItem>
          <Link href="/tools" legacyBehavior passHref>
            <NavigationMenuLink className={cn(navigationMenuTriggerStyle(), "bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide")}>
              {t['viewAll'] || 'Explore Tools'}
            </NavigationMenuLink>
          </Link>
        </NavigationMenuItem>
        
        {/* Lặp qua các nhóm (PDF, Image, Word...) */}
        {toolCategories.map((category) => (
          <NavigationMenuItem key={category.id}>
            {/* Tên nhóm (Ví dụ: PDF Tools) */}
            <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide">
              {category.nameKey ? (t[category.nameKey] || category.name) : category.name}
            </NavigationMenuTrigger>

            {/* Nội dung sổ xuống (Dropdown) */}
            <NavigationMenuContent>
              <ul className="grid w-full sm:w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                {/* Lặp qua các công cụ lẻ trong nhóm */}
                {category.tools.map((tool) => (
                  <ListItem
                    key={(tool as any).nameKey || tool.name}
                    title={(tool as any).nameKey ? (t[(tool as any).nameKey] || tool.name) : tool.name}
                    href={tool.href}
                    icon={tool.icon || category.icon} // Dùng icon của tool hoặc icon nhóm
                    isNew={tool.isNew} // Pass isNew directly
                    isPremium={tool.isPremium} // Pass isPremium directly
                  >
                    {/* Mô tả ngắn (nếu có) */}
                    {(tool as any).descriptionKey ? (t[(tool as any).descriptionKey] || tool.description || (t['ui.default_tool_description'] || "Online tool to process your files.")) : (tool.description || (t['ui.default_tool_description'] || "Online tool to process your files."))}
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