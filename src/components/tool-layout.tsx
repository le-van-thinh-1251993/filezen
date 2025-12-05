"use client";

// Lưu ý: Import đúng tên component FileUploader bạn đã tạo trước đó
import { FileUploader, FileWithId } from "@/components/ui/file-uploader"; 
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Download } from "lucide-react";
import { toast } from "sonner";
import React, { useEffect, useState, useRef } from "react";
import { Progress } from "@/components/ui/progress";

// Định nghĩa kiểu dữ liệu cho kết quả trả về từ Server Action
type ActionState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
  newFileName?: string | null; // Thêm thuộc tính tùy chọn này
};

interface ToolLayoutProps {
  title: string;
  description: string;
  action?: (state: any, formData: FormData) => Promise<ActionState>; // Hàm xử lý logic (optional if using actionEndpoint)
  actionEndpoint?: string; // Optional API endpoint to POST formData to
  accept: Record<string, string[]>; // Định dạng file cho phép
  multiple?: boolean;
  children?: React.ReactNode; // Các ô nhập liệu phụ (nếu có)
  submitButtonText?: string;
  passImageDimensions?: boolean; // Prop mới để kiểm soát việc truyền imageDimensions
  submitButtonIcon?: React.ElementType;
}


export function ToolLayout({ 
  title, 
  description, 
  action, 
  actionEndpoint,
  accept, 
  multiple = false, 
  children,
  submitButtonText = "Process File",
  passImageDimensions = false,
  submitButtonIcon
}: ToolLayoutProps) {
  
  const [files, setFiles] = useState<FileWithId[]>([]);
  const [state, setState] = useState<ActionState>({ success: false, error: null, downloadUrl: null });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [imageDimensions, setImageDimensions] = useState<{width: number, height: number} | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<FileWithId>>(new Set());

  // Hiển thị thông báo Toast khi có kết quả
  useEffect(() => {
    if (state.success === false && state.error) {
      toast.error("Error processing file", { description: state.error });
    }
    if (state.success) {
      toast.success("Success!", { description: "Your file is ready for download." });
    }
  }, [state]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (files.length === 0 && Object.keys(accept).length > 0) {
      toast.error("Please upload at least one file.");
      return;
    }

        setIsUploading(true);
        setUploadProgress(0);
        setState({ success: false, error: null, downloadUrl: null }); // Reset state

        // Xác định file nào sẽ được gửi đi
        const filesToProcess = selectedFiles.size > 0 ? Array.from(selectedFiles).map((f) => f.file) : files.map((f) => f.file);

        // Khởi tạo FormData từ form để lấy các input phụ (range, quality, etc.)
        const formData = new FormData(formRef.current!);

        // Xóa các file mặc định đã được thêm tự động để tránh trùng lặp
        formData.delete(multiple ? "files" : "file");

        // Thêm lại các file đã được xử lý (sắp xếp, chọn lọc) theo đúng thứ tự
        filesToProcess.forEach((file) => {
      formData.append("files", file);
        });

    // Dùng XMLHttpRequest để có progress event. If `actionEndpoint` is provided, post there.
    const endpoint = actionEndpoint || "/api/action-proxy";
    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);

    // If we are posting to generic action-proxy, include action name
    if (!actionEndpoint && action) {
      formData.append("__actionName", action.name);
    }

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percentComplete = (e.loaded / e.total) * 100;
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      setIsUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const result: ActionState = JSON.parse(xhr.responseText);
          setState(result);
        } catch {
          setState({
            success: false,
            error: "Invalid server response.",
            downloadUrl: null,
          });
        }
      } else {
        try {
          const result: ActionState = JSON.parse(xhr.responseText);
          setState({ success: false, error: result.error || "An unknown error occurred.", downloadUrl: null });
        } catch {
          setState({
            success: false,
            error: "An unknown server error occurred.",
            downloadUrl: null,
          });
        }
      }
    };

    xhr.onerror = () => {
      setIsUploading(false);
      setState({
        success: false,
        error: "A network error occurred. Please try again.",
        downloadUrl: null,
      });
    };

    xhr.send(formData);
  };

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
          <form ref={formRef} onSubmit={handleFormSubmit} className="space-y-8">
            
            {/* 1. Khu vực Upload File */}
            {Object.keys(accept).length > 0 && (
              <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                <FileUploader 
                    name={multiple ? "files" : "file"} // Tự động đặt name cho input
                    files={files}
                    setFiles={setFiles}
                    selectedFiles={selectedFiles}
                    setSelectedFiles={setSelectedFiles}
                    onImageLoad={setImageDimensions}
                    multiple={multiple} 
                    accept={accept} 
                />
              </div>
            )}

            {/* 2. Khu vực Input phụ (được truyền từ bên ngoài vào) */}
            {/* Chỉ hiện khi đã chọn file hoặc nếu là tool không cần file (như text tools) */}
            {(files.length > 0 || Object.keys(accept).length === 0) && (
              // Chỉ truyền imageDimensions nếu passImageDimensions là true
              passImageDimensions && React.isValidElement<{ imageDimensions?: typeof imageDimensions }>(children)
                ? React.cloneElement(children, { imageDimensions }) 
                : children // Loại bỏ `as any`
            )}

            {/* 3. Nút Submit */}
            {isUploading ? (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-center text-muted-foreground">
                  Uploading... {Math.round(uploadProgress)}%
                </p>
              </div>
            ) : (
              (files.length > 0 || Object.keys(accept).length === 0) && (
                  <Button 
                    type="submit" 
                    disabled={isUploading} 
                    className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]"
                  >
                    {isUploading ? (
                      <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processing...</>
                    ) : (
                      <>
                        {submitButtonIcon && React.createElement(submitButtonIcon, { className: "mr-2 h-5 w-5" })}
                        {submitButtonText}
                      </>
                    )}
                  </Button>
              )
            )}
          </form>

          {/* 4. Kết quả trả về (Nút Download) */}
          {state.success && state.downloadUrl && (
            <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
              <h3 className="text-xl font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
              <p className="text-green-700 dark:text-green-300 mb-6">Your document has been processed successfully.</p>
              
              <Button asChild size="lg" className="h-14 px-8 text-lg shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto">
                <a href={state.downloadUrl} download={state.newFileName || "download"}>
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