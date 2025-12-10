"use client";

import { useState } from "react";
import { useJobFlow } from "@/hooks/useJobFlow";
import { JobProgress, UploadProgress, ErrorDisplay } from "@/components/job-progress";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUploader, FileWithId } from "@/components/ui/file-uploader";
import { toast } from "sonner";

interface JobBasedToolLayoutProps {
  title: string;
  description: string;
  tool: string; // Tool identifier for job API
  accept: Record<string, string[]>;
  multiple?: boolean;
  children?: React.ReactNode;
  submitButtonText?: string;
  defaultParams?: Record<string, any>;
}

/**
 * New ToolLayout component using Job-based flow
 * Upload → Job → Poll → Result
 */
export function JobBasedToolLayout({
  title,
  description,
  tool,
  accept,
  multiple = false,
  children,
  submitButtonText = "Process File",
  defaultParams = {},
}: JobBasedToolLayoutProps) {
  const [files, setFiles] = useState<FileWithId[]>([]);
  const { state, submitJob, reset } = useJobFlow();

  const handleSubmit = async () => {
    if (files.length === 0) {
      toast.error("Please upload a file first");
      return;
    }

    const file = files[0].file;

    // Extract additional params from children if needed
    const params = { ...defaultParams };

    // Submit job
    const result = await submitJob(file, tool, params);

    if (!result.success) {
      toast.error(result.error || "Failed to process file");
    }
  };

  const handleDownload = () => {
    if (state.resultUrl) {
      window.open(state.resultUrl, '_blank');
    }
  };

  const handleReset = () => {
    reset();
    setFiles([]);
  };

  const isProcessing = state.uploading || state.jobStatus === 'queued' || state.jobStatus === 'processing';

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Uploader */}
          <FileUploader
            name="file"
            files={files}
            setFiles={setFiles}
            selectedFiles={new Set()}
            setSelectedFiles={() => {}}
            accept={accept}
            multiple={multiple}
          />

          {/* Custom children (params inputs, options, etc.) */}
          {children}

          {/* Submit Button */}
          {files.length > 0 && state.jobStatus === 'idle' && (
            <Button
              onClick={handleSubmit}
              disabled={isProcessing}
              className="w-full"
              size="lg"
            >
              {submitButtonText}
            </Button>
          )}

          {/* Upload Progress */}
          {state.uploading && (
            <UploadProgress
              progress={state.uploadProgress}
              fileName={files[0]?.file.name}
            />
          )}

          {/* Job Progress */}
          <JobProgress
            status={state.jobStatus}
            progress={state.jobProgress}
            resultUrl={state.resultUrl}
            errorMessage={state.errorMessage}
            onDownload={handleDownload}
            onReset={handleReset}
          />

          {/* Error Display (non-job errors) */}
          {state.errorMessage && state.jobStatus === 'idle' && (
            <ErrorDisplay error={state.errorMessage} onDismiss={handleReset} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
