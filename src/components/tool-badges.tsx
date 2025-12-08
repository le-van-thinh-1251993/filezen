// Re-export tool badge components from the UI folder so consumers can import
// from `src/components/tool-badges.tsx` for a consistent components surface.
import { ToolBadge, PremiumBadge } from "./ui/badges";

export { ToolBadge, PremiumBadge };

const badges = { ToolBadge, PremiumBadge };
export default badges;
