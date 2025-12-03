"use client";

import { useFormState, useFormStatus } from "react-dom";
// Nếu import lỗi, hãy kiểm tra lại đường dẫn file actions.ts trong thư mục src/lib/
import { mergePdf } from "@/lib/actions"; 
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Loader2, Shuffle } from "lucide-react";

// Khởi tạo trạng thái ban đầu cho form
const initialState = {
  success: false,
  error: null as string | null, // Định nghĩa kiểu dữ liệu rõ ràng hơn
  downloadUrl: null as string | null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Merging...
        </>
      ) : (
        <>
          <Shuffle className="mr-2 h-4 w-4" /> Merge PDFs
        </>
      )}
    </Button>
  );
}

export default function MergePdfPage() {
  // @ts-ignore - Bỏ qua lỗi check type tạm thời nếu state chưa khớp hoàn toàn
  const [state, formAction] = useFormState(mergePdf, initialState);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    // @ts-ignore
    if (state?.success === false && state?.error) {
       // @ts-ignore
      toast.error("Merge Failed", { description: state.error });
    }
  }, [state]);

  const handleFilesAccepted = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Merge PDF</CardTitle>
          <CardDescription>Combine multiple PDF files into a single document.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-6">
            <FileUploader
              onFilesAccepted={handleFilesAccepted}
              multiple={true}
              accept={{ "application/pdf": [".pdf"] }}
            />
            {files.length > 0 && <SubmitButton />}
          </form>

          {/* @ts-ignore */}
          {state?.success && state?.downloadUrl && (
            <div className="mt-6 p-4 bg-green-100 border border-green-200 rounded-lg text-center">
              <h3 className="font-semibold text-green-800">Merge Successful!</h3>
              <p className="text-sm text-green-700 mb-4">Your file is ready for download.</p>
              <Button asChild>
                 {/* @ts-ignore */}
                <a href={state.downloadUrl} download>
                  <Download className="mr-2 h-4 w-4" /> Download Merged PDF
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}