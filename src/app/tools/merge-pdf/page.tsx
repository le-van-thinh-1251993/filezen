"use client";

import Link from "next/link";
// --- QUAN TRỌNG: Dùng useActionState từ "react" cho Next.js 15/16 + React 19 ---
import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import { mergePdf } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { useEffect, useState, Fragment } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, Loader2, Shuffle } from "lucide-react";

// Định nghĩa kiểu dữ liệu cho state
type MergeState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
};

// Trạng thái ban đầu
const initialState: MergeState = {
  success: false,
  error: null,
  downloadUrl: null,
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
  // --- SỬA LỖI: Dùng useActionState thay vì useFormState ---
  const [state, formAction] = useActionState(mergePdf, initialState);
  
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (state.success === false && state.error) {
      toast.error("Merge Failed", { description: state.error });
    }
  }, [state]);

  const handleFilesAccepted = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl">Merge PDF</CardTitle>
        <CardDescription>
          Combine multiple PDF files into a single document.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <FileUploader
            name="files"
            onFilesAccepted={handleFilesAccepted}
            multiple={true}
            accept={{ "application/pdf": [".pdf"] }}
          />
          {files.length > 0 && <SubmitButton />}
        </form>

        {state.success && state.downloadUrl && (
          <div className="mt-6 p-4 bg-green-100 border border-green-200 rounded-lg text-center">
            <h3 className="font-semibold text-green-800">Merge Successful!</h3>
            <p className="text-sm text-green-700 mb-4">
              Your file is ready for download.
            </p>
            <Button asChild>
              <a href={state.downloadUrl} download>
                <Download className="mr-2 h-4 w-4" /> Download Merged PDF
              </a>
            </Button>
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button variant="link" asChild className="w-full text-muted-foreground">
          <Link href="/">
            &larr; Quay về trang chủ
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}