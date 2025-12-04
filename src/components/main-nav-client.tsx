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
} from "@/components/ui/navigation-menu";
import { toolCategories } from "@/lib/config";
import { Code, Crown } from "lucide-react";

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
            className={cn(
              "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground group",
              className
            )}
            {...props}
          >
            <div className="flex items-center justify-between text-sm font-bold leading-none text-foreground group-hover:text-blue-600 transition-colors">
              <div className="flex items-center gap-2">
                {Icon ? <Icon className="h-4 w-4" /> : <Code className="h-4 w-4" />}
                {title}
              </div>
              <div className="flex items-center gap-2">
                {isNew && <span className="text-xs font-bold text-white bg-green-500 px-2 py-0.5 rounded-full">New</span>}
                {isPremium && (
                  <div className="flex items-center gap-1 text-yellow-600 dark:text-yellow-500">
                    <Crown className="h-3 w-3 fill-current" />
                    <span className="text-xs font-bold">Premium</span>
                  </div>
                )}
              </div>
            </div>
            <p className="line-clamp-2 text-xs leading-snug text-muted-foreground mt-1">
              {children}
            </p>
          </Link>
        </NavigationMenuLink>
      </li>
    );
  };

export function MainNavClient() {
    return (
        <NavigationMenu>
            <NavigationMenuList>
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
                                        isNew={tool.isNew}
                                        isPremium={tool.isPremium}
                                    >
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