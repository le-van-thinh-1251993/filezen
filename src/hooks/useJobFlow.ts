"use client";

import { useState, useCallback, useRef } from 'react';
import { uploadFile, createJob, getJobStatus, getErrorMessage } from '@/lib/api-client';
import type { JobStatusResponse } from '@/lib/api-client';

type JobState = {
  // Upload phase
  uploading: boolean;
  uploadProgress: number;

  // Job phase
  jobId: string | null;
  jobStatus: 'idle' | 'queued' | 'processing' | 'success' | 'failed';
  jobProgress: number;
  resultUrl: string | null;
  errorMessage: string | null;

  // File tracking
  fileId: string | null;
};

export function useJobFlow() {
  const [state, setState] = useState<JobState>({
    uploading: false,
    uploadProgress: 0,
    jobId: null,
    jobStatus: 'idle',
    jobProgress: 0,
    resultUrl: null,
    errorMessage: null,
    fileId: null,
  });

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Start job polling
   */
  const startPolling = useCallback((jobId: string) => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    pollingIntervalRef.current = setInterval(async () => {
      try {
        const status = await getJobStatus(jobId);

        setState((prev) => ({
          ...prev,
          jobStatus: status.status,
          jobProgress: status.progress,
          resultUrl: status.resultUrl || null,
          errorMessage: status.errorMessage || null,
        }));

        // Stop polling on terminal states
        if (status.status === 'success' || status.status === 'failed') {
          if (pollingIntervalRef.current) {
            clearInterval(pollingIntervalRef.current);
            pollingIntervalRef.current = null;
          }
        }
      } catch (error) {
        console.error('Polling error:', error);
        // Continue polling on error (transient network issues)
      }
    }, 2000); // Poll every 2 seconds
  }, []);

  /**
   * Stop job polling
   */
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  }, []);

  /**
   * Complete flow: upload file → create job → poll status
   */
  const submitJob = useCallback(
    async (file: File, tool: string, params: Record<string, any> = {}) => {
      try {
        // Reset state
        setState({
          uploading: true,
          uploadProgress: 0,
          jobId: null,
          jobStatus: 'idle',
          jobProgress: 0,
          resultUrl: null,
          errorMessage: null,
          fileId: null,
        });

        // 1. Upload file
        const fileId = await uploadFile(file, (percent) => {
          setState((prev) => ({ ...prev, uploadProgress: percent }));
        });

        setState((prev) => ({ ...prev, uploading: false, fileId }));

        // 2. Create job
        const { jobId, status } = await createJob(fileId, tool, params);

        setState((prev) => ({
          ...prev,
          jobId,
          jobStatus: status,
        }));

        // 3. Start polling
        startPolling(jobId);

        return { success: true, jobId };
      } catch (error: any) {
        const errorMsg = getErrorMessage(error.message || error);
        setState((prev) => ({
          ...prev,
          uploading: false,
          jobStatus: 'failed',
          errorMessage: errorMsg,
        }));

        return { success: false, error: errorMsg };
      }
    },
    [startPolling]
  );

  /**
   * Reset state
   */
  const reset = useCallback(() => {
    stopPolling();
    setState({
      uploading: false,
      uploadProgress: 0,
      jobId: null,
      jobStatus: 'idle',
      jobProgress: 0,
      resultUrl: null,
      errorMessage: null,
      fileId: null,
    });
  }, [stopPolling]);

  return {
    state,
    submitJob,
    reset,
    stopPolling,
  };
}
