"use client";

// --- QUAN TRỌNG: Dùng useActionState từ "react" (thay vì useFormState từ react-dom) ---
import { useActionState } from "react"; 
import { useFormStatus } from "react-dom";
import { mergePdf } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Download, Loader2, Shuffle } from "lucide-react";

// Định nghĩa kiểu dữ liệu cho state
type MergeState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
};

const initialState: MergeState = {
  success: false,
  error: null,
  downloadUrl: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Merging...
        </>
      ) : (
        <>
          <Shuffle className="mr-2 h-5 w-5" /> Merge PDFs
        </>
      )}
    </Button>
  );
}

export default function MergePdfPage() {
  // SỬA LỖI: Dùng useActionState
  const [state, formAction] = useActionState(mergePdf, initialState);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (state.success === false && state.error) {
      toast.error("Merge Failed", { description: state.error });
    }
    if (state.success) {
        toast.success("Success!", { description: "Your merged PDF is ready." });
    }
  }, [state]);

  const handleFilesAccepted = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
        <div className="text-center mb-10 space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-foreground">Merge PDF Files</h1>
            <p className="text-lg text-muted-foreground">Combine multiple PDF files into a single document.</p>
        </div>

        <Card className="border shadow-lg overflow-hidden">
            <CardContent className="p-8">
                <form action={formAction} className="space-y-8">
                <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                    <FileUploader
                        name="files"
                        onFilesAccepted={handleFilesAccepted}
                        multiple={true}
                        accept={{ "application/pdf": [".pdf"] }}
                    />
                </div>
                {files.length > 0 && <SubmitButton />}
                </form>

                {state.success && state.downloadUrl && (
                <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
                    <h3 className="text-xl font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
                    <p className="text-green-700 dark:text-green-300 mb-6">
                    Your merged file is ready for download.
                    </p>
                    <Button asChild size="lg" className="h-14 px-8 text-lg shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto">
                    <a href={state.downloadUrl} download>
                        <Download className="mr-2 h-6 w-6" /> Download Merged PDF
                    </a>
                    </Button>
                </div>
                )}
            </CardContent>
        </Card>
    </div>
  );
}