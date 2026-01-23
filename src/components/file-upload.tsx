"use client";

import { useState, useCallback, useRef, useTransition } from "react";
import { type Accept, useDropzone } from "react-dropzone";
import { UploadCloud, File as FileIcon, X, Loader2, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "./language-context";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { FileWithPreview, ActionResult } from "@/lib/types";
import type { LucideIcon } from "lucide-react";

interface FileUploadProps {
  action: (formData: FormData) => Promise<ActionResult>;
  accept: Accept;
  multiple?: boolean;
  submitButtonText?: string;
  submitButtonIcon?: LucideIcon;
  children?: React.ReactNode;
  className?: string;
}

export function FileUpload({
  action,
  accept,
  multiple = false,
  submitButtonText = "Process",
  submitButtonIcon: SubmitIcon = FileIcon,
  children,
  className,
}: FileUploadProps) {
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useLanguage();

  // Di chuyển handleReset lên trước onDrop để khắc phục lỗi "Cannot access variable before it is declared"
  const handleReset = useCallback(() => {
    files.forEach((file) => URL.revokeObjectURL(file.preview));
    setFiles([]);
    setResult(null);
    formRef.current?.reset();
  }, [files]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (!multiple && acceptedFiles.length > 1) {
        toast.error("You can only upload one file at a time.");
        return;
      }
      handleReset(); // Reset previous state when new files are dropped
      setFiles(
        acceptedFiles.map((file) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        )
      );
    },
    [multiple, handleReset] // Thêm handleReset vào dependency array
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
  });

  const removeFile = (file: FileWithPreview) => {
    setFiles((prevFiles) => prevFiles.filter((f) => f !== file));
    URL.revokeObjectURL(file.preview);
  };

  const handleFormSubmit = (formData: FormData) => {
    if (files.length === 0) {
      toast.error("Please upload at least one file.");
      return;
    }

    files.forEach((file) => {
      formData.append("files", file);
    });

    startTransition(async () => {
      const res = await action(formData);
      setResult(res); // Set the result regardless of success or failure
      if (res.success) {
        toast.success("Processing complete!");
      } else {
        toast.error(res.error || "An unknown error occurred.");
      }
    });
  };

  const handleDownload = () => {
    if (result?.downloadUrl) {
      const link = document.createElement("a");
      link.href = result.downloadUrl;
      link.download = result.newFileName || "download";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  if (result?.success) {
    return (
      <Card className="w-full max-w-lg mx-auto text-center p-8 border-dashed border-green-500 bg-green-50/50">
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <h3 className="text-2xl font-semibold text-green-800">{t.successTitle}</h3>
          <p className="text-muted-foreground">{t.successDescription}</p>
          <div className="flex gap-4 mt-4">
            <Button onClick={handleDownload} className="h-12 px-6 text-lg bg-green-600 hover:bg-green-700">
              <Download className="mr-2 h-5 w-5" />
              {t.downloadFile}
            </Button>
            <Button onClick={handleReset} variant="outline" className="h-12 px-6 text-lg">
              <RefreshCw className="mr-2 h-5 w-5" />
              {t.processAnother}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form action={handleFormSubmit} ref={formRef}>
      <Card className="w-full max-w-lg mx-auto border-dashed hover:border-primary transition-colors">
        <CardContent className="p-6">
          {files.length === 0 ? (
            <div
              {...getRootProps()}
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all",
                "hover:border-primary hover:bg-primary/5",
                isDragActive
                  ? "border-primary bg-primary/10 scale-[1.02]"
                  : "border-border bg-background",
                className
              )}    >
              <input {...getInputProps()} />
              <UploadCloud className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="font-semibold">{t.dragDrop}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {multiple ? t.uploadMultiple : t.uploadSingle}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {files.map((file) => (
                <div key={file.preview} className="flex items-center justify-between p-2 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileIcon className="h-6 w-6 text-muted-foreground" />
                    <span className="font-medium text-sm truncate max-w-xs">{file.name}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeFile(file)} className="h-8 w-8">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {files.length > 0 && (
        <div className="mt-6 space-y-6">
          {children && <div className="options-container">{children}</div>}
          <div className="flex justify-center">
            <Button type="submit" disabled={isPending} className="h-14 px-8 text-lg w-full max-w-xs">
              {isPending ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <SubmitIcon className="mr-2 h-5 w-5" />
              )}
              {isPending ? t.processing : submitButtonText}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}