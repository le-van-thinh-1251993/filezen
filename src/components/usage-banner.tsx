"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useUsageLimit } from "@/hooks/use-usage-limit";
import { useLanguage } from "@/components/language-context";
import { AlertCircle, Zap, Crown } from "lucide-react";
import Link from "next/link";

export function UsageBanner() {
    const { status } = useSession();
    const pathname = usePathname();
    const { t } = useLanguage();
    const toolId = pathname?.split('/').pop() || 'unknown-tool';

    // Only show on tool pages
    const isToolPage = pathname?.startsWith('/tools/');

    const { count, limit, remaining, role, isLoading } = useUsageLimit({
        toolId: isToolPage ? toolId : 'home'
    });

    // Don't show for admins or on non-tool pages
    if (!isToolPage || role === 'admin' || isLoading) {
        return null;
    }

    const isGuest = status === 'unauthenticated';
    const percentage = (count / limit) * 100;

    // Color coding based on usage
    const getColorClass = () => {
        if (percentage >= 90) return 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-800 dark:text-red-400';
        if (percentage >= 70) return 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-800 dark:text-amber-400';
        return 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/20 dark:border-blue-800 dark:text-blue-400';
    };

    const getIcon = () => {
        if (percentage >= 90) return <AlertCircle className="h-4 w-4" />;
        if (isGuest) return <Zap className="h-4 w-4" />;
        return <Crown className="h-4 w-4" />;
    };

    return (
        <div className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-3 shadow-lg transition-all ${getColorClass()}`}>
            <div className="flex items-start gap-3">
                <div className="mt-0.5">
                    {getIcon()}
                </div>
                <div className="flex-1 space-y-1">
                    <p className="text-sm font-semibold">
                        {isGuest ? (t['usage.guestMode'] || 'Guest Mode') : (t['usage.freeAccount'] || 'Free Account')}
                    </p>
                    <p className="text-xs">
                        {t['usage.remaining'] || 'Remaining'}: <span className="font-bold">{remaining}/{limit}</span> {t['usage.usesToday'] || 'uses today'}
                    </p>
                    {isGuest ? (
                        <Link
                            href="/signup"
                            className="inline-block text-xs font-medium underline hover:no-underline mt-1"
                        >
                            {t['usage.signupForMore'] || `Sign up for ${limit === 3 ? '10' : 'more'} uses`} →
                        </Link>
                    ) : remaining <= 2 && (
                        <Link
                            href="/settings"
                            className="inline-block text-xs font-medium underline hover:no-underline mt-1"
                        >
                            {t['usage.upgradePremium'] || 'Upgrade to Premium for unlimited uses'} →
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
