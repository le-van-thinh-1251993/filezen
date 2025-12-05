import { NextResponse } from "next/server";
import * as actions from "@/lib/actions";
import { type ActionResult } from "@/lib/types"; // Sửa đường dẫn import

// Tạo một map để truy cập các action bằng tên
const availableActions = actions as unknown as Record<string, (formData: FormData) => Promise<ActionResult>>;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const actionNameValue = formData.get("__actionName");
    const actionName = typeof actionNameValue === 'string' ? actionNameValue : null;

    if (!actionName || !availableActions[actionName]) {
      return NextResponse.json(
        { success: false, error: "Invalid action specified." },
        { status: 400 }
      );
    }

    // Xóa actionName khỏi formData trước khi truyền đi
    formData.delete("__actionName");

    const actionToCall = availableActions[actionName];
    
    // Gọi Server Action với state là null và formData
    const result = await actionToCall(formData);

    return NextResponse.json(result);

  } catch (error) {
    console.error("Action Proxy Error:", error);
    return NextResponse.json(
      { success: false, error: "An internal server error occurred." },
      { status: 500 }
    );
  }
}