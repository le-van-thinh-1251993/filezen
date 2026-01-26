/**
 * Check if a tool should display the "New" badge
 * Badge is shown for 30 days after the tool was created
 */
export function isToolNew(createdAt?: string): boolean {
    if (!createdAt) return false;

    try {
        const created = new Date(createdAt);
        const now = new Date();

        // Reset time part to ensure day-only comparison
        created.setHours(0, 0, 0, 0);
        now.setHours(0, 0, 0, 0);

        const daysDiff = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));

        return daysDiff >= 0 && daysDiff < 30;
    } catch {
        return false;
    }
}

/**
 * Get the age of a tool in days
 */
export function getToolAgeDays(createdAt?: string): number {
    if (!createdAt) return -1;

    try {
        const created = new Date(createdAt);
        const now = new Date();
        return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
    } catch {
        return -1;
    }
}
