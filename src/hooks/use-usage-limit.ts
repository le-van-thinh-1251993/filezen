
import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';

interface UseUsageLimitProps {
    toolId: string;
}

interface UsageState {
    count: number;
    limit: number;
    remaining: number;
    canUse: boolean;
    role: string;
    isLoading: boolean;
}

export function useUsageLimit({ toolId }: UseUsageLimitProps) {
    const { data: session, status } = useSession();
    const [usage, setUsage] = useState<UsageState>({
        count: 0,
        limit: 3,
        remaining: 3,
        canUse: true,
        role: 'guest',
        isLoading: true,
    });

    const isAuthenticated = status === 'authenticated';
    const userRole = session?.user?.role?.toLowerCase();
    const isAdmin = userRole === 'admin' || 
                    userRole === 'super-admin' || 
                    userRole === 'super_admin' ||
                    userRole === 'superadmin';

    // Load usage
    const loadUsage = useCallback(async () => {
        setUsage(prev => ({ ...prev, isLoading: true }));

        if (isAuthenticated) {
            if (isAdmin) {
                setUsage({
                    count: 0,
                    limit: Infinity,
                    remaining: Infinity,
                    canUse: true,
                    role: 'admin',
                    isLoading: false
                });
                return;
            }

            try {
                const res = await fetch(`/api/usage?toolId=${toolId}`);
                if (res.ok) {
                    const data = await res.json();
                    setUsage({
                        ...data,
                        canUse: data.remaining > 0,
                        isLoading: false
                    });
                }
            } catch (error) {
                console.error('Failed to fetch usage:', error);
            }
        } else {
            // Guest logic: LocalStorage
            const today = new Date().toISOString().split('T')[0];
            const storageKey = `filezen_usage_${toolId}_${today}`;
            const storedCount = parseInt(localStorage.getItem(storageKey) || '0', 10);
            const limit = 3;
            const remaining = Math.max(0, limit - storedCount);

            setUsage({
                count: storedCount,
                limit,
                remaining,
                canUse: remaining > 0,
                role: 'guest',
                isLoading: false
            });
        }
    }, [toolId, isAuthenticated, isAdmin]);

    useEffect(() => {
        if (status !== 'loading') {
            loadUsage();
        }
    }, [status, loadUsage]);

    const incrementUsage = async () => {
        console.log('[incrementUsage] Starting...', { isAdmin, isAuthenticated, toolId, usage });
        
        if (isAdmin) {
            console.log('[incrementUsage] User is admin, skipping');
            return true;
        }

        if (!usage.canUse) {
            console.log('[incrementUsage] Cannot use - limit reached');
            toast.error(`You have reached your daily limit for this tool.`);
            return false;
        }

        if (isAuthenticated) {
            // API call
            console.log('[incrementUsage] Calling API...');
            try {
                const res = await fetch('/api/usage', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ toolId }),
                });
                
                console.log('[incrementUsage] API response status:', res.status);

                if (res.ok) {
                    const data = await res.json();
                    console.log('[incrementUsage] API success:', data);
                    setUsage(prev => ({
                        ...prev,
                        count: data.count,
                        remaining: data.remaining,
                        canUse: data.remaining > 0
                    }));
                    return true;
                } else {
                    const errorData = await res.json();
                    console.error('[incrementUsage] API error:', errorData);
                    toast.error(errorData.error || 'Failed to update usage');
                    return false;
                }
            } catch (error) {
                console.error('[incrementUsage] Failed to increment usage:', error);
                return false;
            }
        } else {
            // Guest: Update LocalStorage
            const today = new Date().toISOString().split('T')[0];
            const storageKey = `filezen_usage_${toolId}_${today}`;
            const newCount = usage.count + 1;
            localStorage.setItem(storageKey, newCount.toString());

            const limit = 3;
            const remaining = Math.max(0, limit - newCount);

            setUsage({
                count: newCount,
                limit,
                remaining,
                canUse: remaining > 0,
                role: 'guest',
                isLoading: false
            });
            return true;
        }
    };

    const checkLimit = () => {
        if (!usage.canUse) {
            // Trigger modal or toast
            return false;
        }
        return true;
    };

    return {
        ...usage,
        incrementUsage,
        checkLimit,
        reload: loadUsage
    };
}
