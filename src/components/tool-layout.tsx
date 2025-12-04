"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
// Lưu ý: Import đúng tên component FileUploader bạn đã tạo trước đó
import { FileUploader } from "@/components/file-uploader"; 
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Download, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";

// Định nghĩa kiểu dữ liệu cho kết quả trả về từ Server Action
type ActionState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
};

interface ToolLayoutProps {
  title: string;
  description: string;
  action: (state: any, formData: FormData) => Promise<ActionState>; // Hàm xử lý logic
  accept: Record<string, string[]>; // Định dạng file cho phép
  multiple?: boolean;
  children?: React.ReactNode; // Các ô nhập liệu phụ (nếu có)
  submitButtonText?: string;
  submitButtonIcon?: React.ElementType;
}

// Component nút Submit (Tự động hiện Loading và disable khi đang xử lý)
function SubmitButton({ text, icon: Icon }: { text: string, icon: any }) {
  const { pending } = useFormStatus();
  return (
    // Đã đổi sang màu XANH DƯƠNG (blue-600)
    <Button 
      type="submit" 
      disabled={pending} 
      className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]"
    >
      {pending ? (
        <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
      ) : (
        <>{Icon && <Icon className="mr-2 h-5 w-5" />} {text}</>
      )}
    </Button>
  );
}

export function ToolLayout({ 
  title, 
  description, 
  action, 
  accept, 
  multiple = false, 
  children,
  submitButtonText = "Process File",
  submitButtonIcon
}: ToolLayoutProps) {
  
  const initialState: ActionState = { success: false, error: null, downloadUrl: null };
  // Sử dụng useActionState để quản lý trạng thái form (React 19 / Next.js 15)
  const [state, formAction] = useActionState(action, initialState);
  const [files, setFiles] = useState<File[]>([]);

  // Hiển thị thông báo Toast khi có kết quả
  useEffect(() => {
    if (state.success === false && state.error) {
      toast.error("Error processing file", { description: state.error });
    }
    if (state.success) {
      toast.success("Success!", { description: "Your file is ready for download." });
    }
  }, [state]);

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      {/* Phần Tiêu đề */}
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-foreground">{title}</h1>
        <p className="text-lg text-muted-foreground">{description}</p>
      </div>

      {/* Phần Thẻ Chứa Form */}
      <Card className="border shadow-lg overflow-hidden">
        <CardContent className="p-8">
          <form action={formAction} className="space-y-8">
            
            {/* 1. Khu vực Upload File */}
            <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                <FileUploader 
                    name={multiple ? "files" : "file"} // Tự động đặt name cho input
                    onFilesAccepted={setFiles} 
                    multiple={multiple} 
                    accept={accept} 
                />
            </div>

            {/* 2. Khu vực Input phụ (được truyền từ bên ngoài vào) */}
            {/* Chỉ hiện khi đã chọn file hoặc nếu là tool không cần file (như text tools) */}
            {(files.length > 0 || Object.keys(accept).length === 0) && children}

            {/* 3. Nút Submit */}
            {(files.length > 0 || Object.keys(accept).length === 0) && (
                <SubmitButton 
                  text={submitButtonText} 
                  icon={submitButtonIcon || CheckCircle} 
                />
            )}
          </form>

          {/* 4. Kết quả trả về (Nút Download) */}
          {state.success && state.downloadUrl && (
            <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
              <h3 className="text-xl font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
              <p className="text-green-700 dark:text-green-300 mb-6">Your document has been processed successfully.</p>
              
              <Button asChild size="lg" className="h-14 px-8 text-lg shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto">
                <a href={state.downloadUrl} download>
                  <Download className="mr-2 h-6 w-6" /> Download Now
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}