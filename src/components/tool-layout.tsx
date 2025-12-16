"use client";

import { FileUploader, FileWithId } from "@/components/ui/file-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react"; // ⬅️ ĐÃ XÓA Loader2
import { toast } from "sonner";
import React, { useEffect, useState, useRef } from "react";
import { Progress } from "@/components/ui/progress";

type ActionState = {
  success: boolean;
  error: string | null;
  downloadUrl: string | null;
  newFileName?: string | null;
};

interface ToolLayoutProps {
  title: string;
  description: string;
  detailedDescription?: string;
  action?: (state: any, formData: FormData) => Promise<ActionState>;
  actionEndpoint?: string;
  accept: Record<string, string[]>;
  multiple?: boolean;
  children?: React.ReactNode;
  submitButtonText?: string;
  passImageDimensions?: boolean;
  submitButtonIcon?: React.ElementType;
  onSuccess?: (data: any) => void;
}

export function ToolLayout({
  title,
  description,
  detailedDescription,
  action,
  actionEndpoint,
  accept,
  multiple = false,
  children,
  submitButtonText = "Process File",
  passImageDimensions = false,
  submitButtonIcon,
  onSuccess,
}: ToolLayoutProps) {
  const [files, setFiles] = useState<FileWithId[]>([]);
  const [state, setState] = useState<ActionState>({ success: false, error: null, downloadUrl: null });
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<Set<FileWithId>>(new Set());

  const usePresigned = process.env.NEXT_PUBLIC_USE_PRESIGNED === "true";

  useEffect(() => {
    console.log("State changed:", {
      success: state.success,
      error: state.error,
      hasDownloadUrl: !!state.downloadUrl,
      downloadUrlLength: state.downloadUrl?.length,
      newFileName: state.newFileName
    });
    
    if (state.success === false && state.error) {
      toast.error("Error", { description: state.error });
    }
    if (state.success) {
      toast.success("Success!", { description: "Your file is ready for download." });
    }
  }, [state]);

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    console.log("Form submitted - files:", files.length, "accept:", Object.keys(accept).length);
    
    if (isUploading) {
      console.log("Already uploading, ignoring submission");
      return;
    }
    
    if (files.length === 0 && Object.keys(accept).length > 0) {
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
          const progress = Math.round(((i + 1) / filesToProcess.length) * 100);
          setUploadProgress(progress);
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
    if (!multiple && filesToProcess.length === 0 && Object.keys(accept).length === 0) {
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
      const contentType = xhr.getResponseHeader("Content-Type") || "";
      
      console.log("Response received:", {
        status: xhr.status,
        contentType,
        blobType: blob.type,
        blobSize: blob.size,
        isJSON: contentType.includes("application/json") || blob.type === "application/json"
      });

      // Check if response is JSON (either by Content-Type or blob type)
      // Always try to parse as JSON if Content-Type indicates JSON, regardless of size
      const isJsonResponse = contentType.includes("application/json") || blob.type === "application/json";
      if (isJsonResponse || (blob.size > 0 && blob.size < 1000000)) {
        console.log("Attempting to parse as JSON, blob size:", blob.size, "contentType:", contentType);
        const reader = new FileReader();
        reader.onload = () => {
           try {
             // Check if result is valid
             if (!reader.result || typeof reader.result !== 'string') {
               console.error("FileReader result is invalid:", reader.result);
               setState({ success: false, error: "Invalid response from server.", downloadUrl: null });
               return;
             }

             const jsonResult = JSON.parse(reader.result);
             console.log("JSON result from server:", jsonResult);
             console.log("JSON result keys:", Object.keys(jsonResult));
             console.log("Has success:", jsonResult.success, "Has downloadUrl:", !!jsonResult.downloadUrl);
             
            // Check if result has data URI (from new tools)
            if (jsonResult.success && jsonResult.downloadUrl) {
              console.log("Setting state with downloadUrl:", jsonResult.downloadUrl.substring(0, 50) + "...");
              // Map fileName to newFileName if needed
              const normalizedState = {
                ...jsonResult,
                newFileName: jsonResult.newFileName || jsonResult.fileName || null,
              };
              setState(normalizedState);
              if (onSuccess) {
                onSuccess(normalizedState);
              }
            } else if (jsonResult.success && jsonResult.files) {
               // Handle multiple files (split operations)
               console.log("Setting state with files array");
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
             } else if (jsonResult.success && (jsonResult.result || jsonResult.text)) {
               // Handle JSON response with result or text field (like word-to-html, pdf-to-text)
               console.log("Setting state with result/text field");
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
             } else if (jsonResult.success) {
               console.log("Setting state with success=true but no downloadUrl");
               setState(jsonResult);
               if (onSuccess) {
                 onSuccess(jsonResult);
               }
             } else {
               console.error("JSON result indicates failure:", jsonResult.error);
               setState({ success: false, error: jsonResult.error || "Request failed", downloadUrl: null });
             }
           } catch (err) {
             console.error("Failed to parse JSON:", err);
             // If parsing fails and Content-Type was JSON, it's an error
             if (contentType.includes("application/json") || blob.type === "application/json") {
               setState({ success: false, error: "Server returned invalid JSON response.", downloadUrl: null });
             } else {
               // If not JSON, try to handle as file download
               if (xhr.status >= 200 && xhr.status < 300 && blob.size > 0) {
                 const url = window.URL.createObjectURL(blob);
                 let fileName = "downloaded-file";
                 const disposition = xhr.getResponseHeader("Content-Disposition");
                 if (disposition && disposition.indexOf("filename=") !== -1) {
                   const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
                   if (matches != null && matches[1]) fileName = matches[1].replace(/['"]/g, "");
                 }
                 setState({ success: true, error: null, downloadUrl: url, newFileName: fileName });
               } else {
                 setState({ success: false, error: "Server error parsing.", downloadUrl: null });
               }
             }
           }
        };
        reader.onerror = (error) => {
          console.error("FileReader error:", error);
          setState({ success: false, error: "Failed to read response.", downloadUrl: null });
        };
        reader.onabort = () => {
          console.error("FileReader aborted");
          setState({ success: false, error: "Response reading was aborted.", downloadUrl: null });
        };
        reader.readAsText(blob);
        return;
      }

      // If we get here and Content-Type was JSON but we didn't parse it, log error
      if (isJsonResponse) {
        console.error("JSON response detected but not parsed, blob size:", blob.size);
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        const url = window.URL.createObjectURL(blob);
        
        let fileName = "downloaded-file";
        const disposition = xhr.getResponseHeader("Content-Disposition");
        if (disposition && disposition.indexOf("filename=") !== -1) {
             const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
             if (matches != null && matches[1]) fileName = matches[1].replace(/['"]/g, "");
        }

        setState({ success: true, error: null, downloadUrl: url, newFileName: fileName });
      } else {
        // Try to parse as JSON error response
        if (blob.type === "application/json" || contentType.includes("application/json")) {
          const reader = new FileReader();
          reader.onload = () => {
            try {
              // Check if result is valid
              if (!reader.result || typeof reader.result !== 'string') {
                console.error("FileReader result is invalid for error response:", reader.result);
                setState({ success: false, error: "Upload failed.", downloadUrl: null });
                return;
              }
              const errorResult = JSON.parse(reader.result);
              setState({ success: false, error: errorResult.error || "Upload failed.", downloadUrl: null });
            } catch (err) {
              console.error("Failed to parse error JSON:", err);
              setState({ success: false, error: "Upload failed.", downloadUrl: null });
            }
          };
          reader.onerror = (error) => {
            console.error("FileReader error when reading error response:", error);
            setState({ success: false, error: "Upload failed.", downloadUrl: null });
          };
          reader.onabort = () => {
            console.error("FileReader aborted when reading error response");
            setState({ success: false, error: "Upload failed.", downloadUrl: null });
          };
          reader.readAsText(blob);
        } else {
          setState({ success: false, error: "Upload failed.", downloadUrl: null });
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

  const displayDescription = detailedDescription || description;

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl">
      <div className="text-center mb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{title}</h1>
      </div>

      <Card className="border shadow-lg overflow-hidden">
        <CardContent className="p-6">
          {/* Tool Description Section */}
          {displayDescription && (
            <div className="mb-6 p-4 bg-muted/30 rounded-lg border border-border">
              <p className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                {displayDescription}
              </p>
            </div>
          )}

          <form ref={formRef} onSubmit={handleFormSubmit} className="space-y-6">
            {Object.keys(accept).length > 0 && (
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

            {(files.length > 0 || Object.keys(accept).length === 0) && (
              passImageDimensions && React.isValidElement<{ imageDimensions?: typeof imageDimensions }>(children)
                ? React.cloneElement(children, { imageDimensions }) 
                : children
            )}

            {isUploading ? (
              <div className="space-y-2">
                <Progress value={uploadProgress} className="w-full" />
                <p className="text-sm text-center text-muted-foreground">Uploading... {Math.round(uploadProgress)}%</p>
              </div>
            ) : (
              (files.length > 0 || Object.keys(accept).length === 0) && (
                  <Button type="submit" disabled={isUploading} className="w-full h-10 text-base font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]">
                    {submitButtonIcon && React.createElement(submitButtonIcon, { className: "mr-2 h-4 w-4" })}
                    {submitButtonText}
                  </Button>
              )
            )}
          </form>

          {(() => {
            // Show download if success and has downloadUrl
            // Don't hide if result contains HTML - HTML files should still be downloadable
            const shouldShow = state.success && state.downloadUrl;
            console.log("Download section render check:", {
              success: state.success,
              hasDownloadUrl: !!state.downloadUrl,
              downloadUrlLength: state.downloadUrl?.length,
              hasResult: !!(state as any).result,
              resultIncludesHtml: (state as any).result?.includes?.('<html'),
              shouldShow
            });
            return shouldShow ? (
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
                <h3 className="text-lg font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
                <p className="text-sm text-green-700 dark:text-green-300 mb-4">Your document has been processed successfully.</p>
                <Button size="default" className="h-10 px-6 text-base shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto">
                  <a href={state.downloadUrl || undefined} download={state.newFileName || "download"}>
                    <Download className="mr-2 h-4 w-4" /> Download Now
                  </a>
                </Button>
              </div>
            ) : null;
          })()}
        </CardContent>
      </Card>
    </div>
  );
}