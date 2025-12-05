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
} from "@/components/ui/navigation-menu"; // Make sure this path is correct
import { toolCategories } from "@/lib/tools-data"; // Sync with homepage data source
import { Code } from "lucide-react";
import { PremiumBadge, ToolBadge } from "@/components/ui/badges"; // Import badges

type ListItemProps = {
  className?: string;
  title: string;
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  isNew?: boolean;
  isPremium?: boolean;
};

const ListItem = ({ className, title, children, icon: Icon, href, isNew, isPremium, ...props }: ListItemProps) => {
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
                <div className="font-bold text-foreground group-hover:text-primary transition-colors">{title}</div>
                <div className="flex items-center gap-2">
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

export function MainNavClient() {
    return (
        <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
                {/* Thêm link đến trang All Tools */}
                <NavigationMenuItem>
                    <Link href="/tools" legacyBehavior passHref>
                        <NavigationMenuLink className={cn("bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide", "inline-flex h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none disabled:pointer-events-none disabled:opacity-50")}>
                            All Tools
                        </NavigationMenuLink>
                    </Link>
                </NavigationMenuItem>
                {toolCategories.map((category) => (
                    <NavigationMenuItem key={category.id}>
                        <NavigationMenuTrigger className="bg-transparent text-muted-foreground hover:text-blue-600 font-bold uppercase tracking-wide">
                            {category.name}
                        </NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px]">
                                {category.tools.map((tool) => (
                                    <ListItem
                                        key={tool.name}
                                        title={tool.name}
                                        href={tool.href}
                                        icon={tool.icon || category.icon}
                                        isNew={(tool as any).isNew}
                                        isPremium={(tool as any).isPremium}
                                      >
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