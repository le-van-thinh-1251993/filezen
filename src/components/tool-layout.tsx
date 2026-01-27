"use client";

import { FileUploader, FileWithId } from "@/components/ui/file-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react"; // ⬅️ ĐÃ XÓA Loader2
import { toast } from "sonner";
import React, { useEffect, useState, useRef, useMemo } from "react";
import { Progress } from "@/components/ui/progress";
import { useUsageLimit } from "@/hooks/use-usage-limit";
import { usePathname } from "next/navigation";
import { LimitReachedModal } from "@/components/limit-reached-modal";

type ActionState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
  newFileName?: string | null;
};

interface ToolLayoutProps {
  title: string;
  description: string;
  action?: (state: any, formData: FormData) => Promise<ActionState>;
  actionEndpoint?: string;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  children?: React.ReactNode;
  submitButtonText?: string;
  passImageDimensions?: boolean;
  submitButtonIcon?: React.ElementType;
  onSuccess?: (data: any) => void;
  alwaysRenderChildren?: boolean; // If true, always render children even without files
}

export function ToolLayout({
  title,
  description,
  action,
  actionEndpoint,
  accept = {},
  multiple = false,
  children,
  submitButtonText = "Process File",
  passImageDimensions = false,
  submitButtonIcon,
  onSuccess,
  alwaysRenderChildren = false,
}: ToolLayoutProps) {
  const pathname = usePathname();
  const toolId = pathname?.split('/').pop() || 'unknown-tool';
  const { incrementUsage, checkLimit, reload, role } = useUsageLimit({ toolId });
  const [showLimitModal, setShowLimitModal] = useState(false);
  
  const [files, setFiles] = useState<FileWithId[]>([]);
  const [state, setState] = useState<ActionState>({ success: false, error: null, downloadUrl: null });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<FileWithId>>(new Set());

  const usePresigned = process.env.NEXT_PUBLIC_USE_PRESIGNED === "true";
  
  // Calculate acceptKeys safely with useMemo to avoid recalculation
  const acceptKeys = useMemo(() => {
    if (!accept || typeof accept !== 'object' || Array.isArray(accept)) {
      return [];
    }
    try {
      return Object.keys(accept);
    } catch {
      return [];
    }
  }, [accept]);

  useEffect(() => {
    if (state.success === false && state.error) {
      toast.error("Error", { description: state.error });
    }
    if (state.success) {
      toast.success("Success!", { description: "Your file is ready for download." });
    }
  }, [state]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("Form submitted - files:", files.length, "accept:", acceptKeys.length);
    
    // Check usage limit before processing
    if (!checkLimit()) {
      console.log("Usage limit reached");
      setShowLimitModal(true);
      return;
    }
    
    if (isUploading) {
      console.log("Already uploading, ignoring submission");
      return;
    }
    
    if (files.length === 0 && acceptKeys.length > 0) {
      toast.error("Please upload at least one file.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setState({ success: false, error: null, downloadUrl: null });

    const filesToProcess = selectedFiles.size > 0 ? Array.from(selectedFiles).map((f) => f.file) : files.map((f) => f.file);
    console.log("Files to process:", filesToProcess.length, "Files:", filesToProcess.map(f => f.name));
    const formData = new FormData(formRef.current!);

    // Normalise file field names so single-file endpoints receive `file`
    // while multi-file endpoints keep using `files`.
    formData.delete("file");
    formData.delete("files");

    if (usePresigned && filesToProcess.length > 0) {
      // Upload to S3 via presigned URL, but still attach original files for backward compatibility.
      const uploadedIds: string[] = [];
      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        try {
          const presignRes = await fetch("/api/uploads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mime: file.type, size: file.size }),
          });
          const presignJson = await presignRes.json();
          if (!presignRes.ok || !presignJson?.data?.uploadUrl) {
            throw new Error(presignJson?.error?.message || "Presign failed");
          }

          const { uploadUrl, fileId } = presignJson.data as { uploadUrl: string; fileId: string };
          const putRes = await fetch(uploadUrl, {
            method: "PUT",
            body: file,
            headers: file.type ? { "Content-Type": file.type } : undefined,
          });
          if (!putRes.ok) throw new Error("Upload to storage failed");
          uploadedIds.push(fileId);
          formData.append(`file_name_${i}`, file.name);
          setUploadProgress(Math.round(((i + 1) / filesToProcess.length) * 100));
        } catch (err: any) {
          setIsUploading(false);
          setState({ success: false, error: err?.message || "Upload failed", downloadUrl: null });
          return;
        }
      }
      formData.append("file_ids", JSON.stringify(uploadedIds));
    }

    // Always attach original files to keep compatibility with current processing endpoints.
    if (multiple) {
      filesToProcess.forEach((file) => formData.append("files", file));
    } else if (filesToProcess[0]) {
      formData.append("file", filesToProcess[0]);
      formData.append("files", filesToProcess[0]);
    }

    const endpoint = actionEndpoint || "/api/action-proxy";
    console.log("Endpoint:", endpoint, "Multiple:", multiple);

    // If no files are involved, use fetch for simpler handling (cover-letter, text tools)
    if (!multiple && filesToProcess.length === 0 && acceptKeys.length === 0) {
      if (!actionEndpoint && action) {
        formData.append("__actionName", action.name);
      }

      try {
        const res = await fetch(endpoint, { method: "POST", body: formData });
        const json = await res.json();
        setIsUploading(false);
        if (res.ok) {
          const normalized = json as ActionState & { fallbackUrl?: string };
          if (!normalized.downloadUrl && normalized.fallbackUrl) {
            normalized.downloadUrl = normalized.fallbackUrl;
          }
          setState(normalized);
          // Increment usage on success
          incrementUsage().then(() => {
            console.log('[ToolLayout] Usage incremented, reloading...');
            reload();
          });
          if (onSuccess) {
            onSuccess(json);
          }
        } else {
          setState({ success: false, error: json?.error || "Request failed", downloadUrl: null });
        }
      } catch {
        setIsUploading(false);
        setState({ success: false, error: "Network error.", downloadUrl: null });
      }
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", endpoint, true);
    xhr.responseType = "blob";
    console.log("XHR opened, endpoint:", endpoint);

    if (!actionEndpoint && action) {
      formData.append("__actionName", action.name);
    }

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        setUploadProgress((e.loaded / e.total) * 100);
      }
    };

    xhr.onload = () => {
      console.log("XHR onload, status:", xhr.status, "response type:", xhr.response?.type, "content-type:", xhr.getResponseHeader("Content-Type"));
      setIsUploading(false);
      
      const blob = xhr.response;
      const contentType = xhr.getResponseHeader("Content-Type") || blob.type || "";

      // Check if response is JSON (error or success with JSON data)
      if (contentType.includes("application/json") || contentType.includes("text/json") || 
          (blob.type && blob.type.includes("json"))) {
        const reader = new FileReader();
        reader.onload = () => {
           try {
             const jsonResult = JSON.parse(reader.result as string);
             console.log("JSON result from server:", jsonResult);
             
             // Check if result has data URI (from new tools)
             if (jsonResult.success && jsonResult.downloadUrl) {
               console.log('[ToolLayout] Processing successful, incrementing usage...');
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
               // Increment usage on success
               incrementUsage().then(() => {
                 console.log('[ToolLayout] Usage incremented, reloading...');
                 reload();
               });
             } else if (jsonResult.success && jsonResult.files) {
               // Handle multiple files (split operations)
               console.log('[ToolLayout] Multiple files processed, incrementing usage...');
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
               // Increment usage on success
               incrementUsage().then(() => {
                 console.log('[ToolLayout] Usage incremented, reloading...');
                 reload();
               });
             } else {
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
             }
           } catch (err) {
             console.error("Failed to parse JSON:", err);
             setState({ success: false, error: "Server error parsing.", downloadUrl: null });
           }
        };
        reader.readAsText(blob);
        return;
      }

      // Handle binary files (PDF, images, etc.)
      if (xhr.status >= 200 && xhr.status < 300) {
        console.log('[ToolLayout] Binary file processed successfully, incrementing usage...');
        // Increment usage on successful file processing
        incrementUsage().then(() => {
          console.log('[ToolLayout] Usage incremented, reloading...');
          reload();
        });
        
        const url = window.URL.createObjectURL(blob);
        
        let fileName = "downloaded-file";
        const disposition = xhr.getResponseHeader("Content-Disposition");
        if (disposition) {
          // Try to extract filename from Content-Disposition header
          // Handle both quoted and unquoted filenames, and URL-encoded filenames
          const filenameMatch = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
          if (filenameMatch && filenameMatch[1]) {
            fileName = filenameMatch[1]
              .replace(/['"]/g, "") // Remove quotes
              .replace(/^UTF-8''/, "") // Remove UTF-8'' prefix if present
              .replace(/%([0-9A-F]{2})/gi, (match, hex) => String.fromCharCode(parseInt(hex, 16))); // Decode URL encoding
          }
        }

        // Also check Content-Type to determine file extension if needed
        if (!fileName.includes('.') && contentType) {
          if (contentType.includes('pdf')) fileName += '.pdf';
          else if (contentType.includes('zip')) fileName += '.zip';
          else if (contentType.includes('image/png')) fileName += '.png';
          else if (contentType.includes('image/jpeg')) fileName += '.jpg';
        }

        console.log("Binary file received, creating download URL:", { fileName, blobType: blob.type, contentType, url });
        setState({ success: true, error: null, downloadUrl: url, newFileName: fileName });
        
        if (onSuccess) {
          onSuccess({ success: true, downloadUrl: url, newFileName: fileName });
        }
      } else {
        // Try to parse error response
        if (contentType.includes("json") || blob.type === "" || !blob.type) {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const errorResult = JSON.parse(reader.result as string);
              setState({ success: false, error: errorResult.error || errorResult.message || "Upload failed.", downloadUrl: null });
            } catch {
              setState({ success: false, error: `Upload failed (${xhr.status}).`, downloadUrl: null });
            }
          };
          reader.readAsText(blob);
        } else {
          setState({ success: false, error: `Upload failed (${xhr.status}).`, downloadUrl: null });
        }
      }
    };

    xhr.onerror = (e) => {
      console.error("XHR onerror:", e);
      setIsUploading(false);
      setState({ success: false, error: "Network error.", downloadUrl: null });
    };

    console.log("Sending XHR with formData");
    xhr.send(formData);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-10 space-y-2">
        <h1 className="text-4xl font-black tracking-tight text-foreground">{title}</h1>
        <p className="text-lg text-muted-foreground">{description}</p>
      </div>

      <Card className="border shadow-lg overflow-hidden">
        <CardContent className="p-8">
          <form ref={formRef} onSubmit={handleFormSubmit} className="space-y-8">
            {acceptKeys.length > 0 && (
              <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                <FileUploader 
                    name={multiple ? "files" : "file"} 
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

            {/* Render children when files are uploaded OR when no file acceptance is required OR alwaysRenderChildren is true */}
            {((files.length > 0 || acceptKeys.length === 0 || alwaysRenderChildren) && children) && (
              passImageDimensions && React.isValidElement(children)
                ? React.cloneElement(children as React.ReactElement<any>, { imageDimensions }) 
                : children
            )}

            {isUploading ? (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-center text-muted-foreground">Uploading... {Math.round(uploadProgress)}%</p>
              </div>
            ) : (
              (files.length > 0 || acceptKeys.length === 0) && (
                  <Button type="submit" disabled={isUploading} className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]">
                    {submitButtonIcon && React.createElement(submitButtonIcon, { className: "mr-2 h-5 w-5" })}
                    {submitButtonText}
                  </Button>
              )
            )}
          </form>

          {state.success && state.downloadUrl && !(state as any).result?.includes?.('<html') && (
            <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
              <h3 className="text-xl font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
              <p className="text-green-700 dark:text-green-300 mb-6">Your document has been processed successfully.</p>
              <Button 
                size="lg" 
                className="h-14 px-8 text-lg shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
                onClick={() => {
                  if (state.downloadUrl) {
                    const link = document.createElement('a');
                    link.href = state.downloadUrl;
                    link.download = state.newFileName || "download";
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }
                }}
              >
                <Download className="mr-2 h-6 w-6" /> Download Now
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      <LimitReachedModal 
        isOpen={showLimitModal} 
        onClose={() => setShowLimitModal(false)}
        role={role}
      />
    </div>
  );
}