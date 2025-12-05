import { NextResponse } from "next/server";
import * as actions from "@/lib/actions";

// Tạo một map để truy cập các action bằng tên
const availableActions: { [key: string]: Function } = actions as any;

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const actionName = formData.get("__actionName") as string;

    if (!actionName || !availableActions[actionName]) {
      return NextResponse.json(
        { success: false, error: "Invalid action specified." },
        { status: 400 }
      );
    }

    formData.delete("__actionName");

    const actionToCall = availableActions[actionName];
    const result = await actionToCall(null, formData);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Action Proxy Error:", error);
    return NextResponse.json(
      { success: false, error: "An internal server error occurred." },
      { status: 500 }
    );
  }
}
