
export type DateRange = "today" | "week" | "month" | "year" | "all";

export function getDateRange(range: DateRange): { start: Date | null; end: Date | null } {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    switch (range) {
        case "today":
            return {
                start: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0),
                end,
            };
        case "week":
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
            weekStart.setHours(0, 0, 0, 0);
            return { start: weekStart, end };
        case "month":
            return {
                start: new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0),
                end,
            };
        case "year":
            return {
                start: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0),
                end,
            };
        case "all":
        default:
            return { start: null, end: null };
    }
}
