import { useLanguage } from "@/components/language-context";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface UsageIndicatorProps {
    count: number;
    limit: number;
    role: string;
    className?: string;
}

export function UsageIndicator({ count, limit, role, className }: UsageIndicatorProps) {
    const { t } = useLanguage();
    if (role === 'admin') return null;

    const percentage = Math.min(100, (count / limit) * 100);
    const remaining = Math.max(0, limit - count);

    return (
        <div className={cn("w-full max-w-xs space-y-1", className)}>
            <div className="flex justify-between text-xs font-medium text-muted-foreground">
                <span>{t['usage.dailyUsage'] || 'Daily Usage'}</span>
                <span>{count} / {limit}</span>
            </div>
            <Progress value={percentage} className="h-2" indicatorClassName={cn(percentage > 90 ? "bg-red-500" : "bg-blue-600")} />
            <p className="text-[10px] text-right text-muted-foreground/80">
                {remaining} {t['usage.usesRemaining'] || 'uses remaining'}
            </p>
        </div>
    );
}
