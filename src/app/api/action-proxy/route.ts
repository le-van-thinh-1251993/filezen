import { NextRequest, NextResponse } from "next/server";
import * as actions from "@/lib/actions";
import { requireRole } from "@/lib/role-guard";
import { withLogging, createErrorResponse } from "@/lib/middleware";

// Chỉ cho phép các action đã được duyệt (giảm rủi ro RCE/DoS)
const ALLOWED_ACTIONS = new Set<string>([
  "handleBase64",
  "beautifyJson",
  "generateCoverLetter",
]);

const availableActions: Record<string, (...args: unknown[]) => unknown> =
  actions as unknown as Record<string, (...args: unknown[]) => unknown>;

export async function POST(request: NextRequest) {
  return withLogging<any>(request, async (req, { requestId, logger }) => {
    try {
      // Chỉ admin mới được dùng proxy này
      const auth = await requireRole(req, ["admin"]);
      if (!auth.ok) {
        logger.warn("Action proxy access denied");
        return auth.res;
      }

      const formData = await req.formData();
      const actionName = formData.get("__actionName") as string;

      if (!actionName || !availableActions[actionName] || !ALLOWED_ACTIONS.has(actionName)) {
        logger.warn("Action proxy invalid action", { actionName });
        return createErrorResponse("ACT_001", "Action not allowed", 400, requestId);
      }

      formData.delete("__actionName");

      const actionToCall = availableActions[actionName] as (...args: unknown[]) => unknown;
      const result = await (actionToCall as (...args: unknown[]) => Promise<unknown>)(null, formData);

      return NextResponse.json(result);
    } catch (error: any) {
      logger.error("Action Proxy Error", { error: error.message, stack: error.stack });
      return createErrorResponse("ACT_500", "Internal server error", 500, requestId);
    }
  });
}
