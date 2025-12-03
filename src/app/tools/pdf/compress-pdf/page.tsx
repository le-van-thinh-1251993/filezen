"use client";

import { mergePdf } from "@/lib/actions"; // Import logic backend có sẵn
import { ToolLayout } from "@/components/tool-layout"; // Import khung sườn
import { Shuffle } from "lucide-react"; // Import icon

export default function compressPdf() {
  return (
    <ToolLayout
      title="Merge PDF Files"
      description="Combine multiple PDFs into one unified document with just one click."
      action={compressPdf} // Chỉ cần truyền hàm xử lý vào đây
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Cho phép chọn nhiều file
      submitButtonText="Compress PDF"
      submitButtonIcon={Shuffle}
    />
  );
}