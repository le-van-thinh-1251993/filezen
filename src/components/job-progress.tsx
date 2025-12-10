"use client";

import { AlertCircle, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

type JobStatus = 'idle' | 'queued' | 'processing' | 'success' | 'failed';

interface JobProgressProps {
  status: JobStatus;
  progress: number;
  resultUrl?: string | null;
  errorMessage?: string | null;
  onDownload?: () => void;
  onReset?: () => void;
}

export function JobProgress({
  status,
  progress,
  resultUrl,
  errorMessage,
  onDownload,
  onReset,
}: JobProgressProps) {
  // Don't render anything if idle
  if (status === 'idle') {
    return null;
  }

  return (
    <Card className="mt-6">
      <CardContent className="pt-6">
        {/* Queued State */}
        {status === 'queued' && (
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-yellow-500 animate-pulse" />
            <div className="flex-1">
              <p className="font-medium">Job Queued</p>
              <p className="text-sm text-muted-foreground">
                Your job is in the queue. Processing will start soon...
              </p>
            </div>
          </div>
        )}

        {/* Processing State */}
        {status === 'processing' && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
              <div className="flex-1">
                <p className="font-medium">Processing...</p>
                <p className="text-sm text-muted-foreground">
                  {progress}% complete
                </p>
              </div>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Success State */}
        {status === 'success' && (
          <div className="space-y-4">
            <Alert className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertTitle className="text-green-800 dark:text-green-200">
                Processing Complete!
              </AlertTitle>
              <AlertDescription className="text-green-700 dark:text-green-300">
                Your file has been processed successfully.
              </AlertDescription>
            </Alert>

            {resultUrl && (
              <div className="flex gap-2">
                <Button
                  onClick={onDownload}
                  className="flex-1"
                  size="lg"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Result
                </Button>
                {onReset && (
                  <Button
                    onClick={onReset}
                    variant="outline"
                    size="lg"
                  >
                    Process Another File
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Failed State */}
        {status === 'failed' && (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Processing Failed</AlertTitle>
              <AlertDescription>
                {errorMessage || 'An error occurred while processing your file.'}
              </AlertDescription>
            </Alert>

            {onReset && (
              <Button
                onClick={onReset}
                variant="outline"
                className="w-full"
              >
                Try Again
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * Upload progress component
 */
interface UploadProgressProps {
  progress: number;
  fileName?: string;
}

export function UploadProgress({ progress, fileName }: UploadProgressProps) {
  return (
    <Card className="mt-6">
      <CardContent className="pt-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
            <div className="flex-1">
              <p className="font-medium">Uploading...</p>
              {fileName && (
                <p className="text-sm text-muted-foreground truncate">
                  {fileName}
                </p>
              )}
            </div>
            <span className="text-sm font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Error display component
 */
interface ErrorDisplayProps {
  error: string;
  onDismiss?: () => void;
}

export function ErrorDisplay({ error, onDismiss }: ErrorDisplayProps) {
  return (
    <Alert variant="destructive" className="mt-6">
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>Error</AlertTitle>
      <AlertDescription className="flex items-center justify-between">
        <span>{error}</span>
        {onDismiss && (
          <Button
            onClick={onDismiss}
            variant="ghost"
            size="sm"
            className="h-auto p-0 hover:bg-transparent"
          >
            Dismiss
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
