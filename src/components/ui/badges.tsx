import { Crown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  className?: string;
}

// "New" / generic small badge used across the UI
export function ToolBadge({
  children,
  className,
}: { children: React.ReactNode } & BadgeProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ring-1",
        // light: pale pink background with red text; dark: solid red pill with white text
        "bg-[#F1E8E8] text-red-600 ring-red-100",
        "dark:bg-red-600 dark:text-white dark:ring-red-400/10",
        className
      )}
    >
      <Sparkles className="h-3 w-3 fill-current" />
      <span>{children}</span>
    </div>
  );
}

// Premium badge with gold/yellow styling matching homepage cards
export function PremiumBadge({ className }: BadgeProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-sm ring-1",
        // light: gold pill (visible on cards) — dark: softer translucent yellow
        "bg-yellow-500 text-white ring-yellow-200",
        "dark:bg-yellow-500/25 dark:text-yellow-100 dark:ring-yellow-400/10",
        className
      )}
    >
      <Crown className="h-3 w-3 fill-current" />
      <span>Premium</span>
    </div>
  );
}
