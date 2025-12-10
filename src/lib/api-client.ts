/**
 * API Client Helpers for Job-based Upload Flow
 * Stage 4: Frontend Integration
 */

export type PresignedUploadResponse = {
  presignedUrl: string;
  fileId: string;
  uploadKey: string;
};

export type CreateJobResponse = {
  jobId: string;
  status: 'queued' | 'processing' | 'success' | 'failed';
};

export type JobStatusResponse = {
  id: string;
  status: 'queued' | 'processing' | 'success' | 'failed';
  progress: number;
  resultUrl?: string;
  errorMessage?: string;
  createdAt: string;
  finishedAt?: string;
};

export type ApiError = {
  error: string;
  code?: string;
  details?: any;
};

/**
 * Request presigned upload URL from backend
 */
export async function requestPresignedUpload(
  mime: string,
  size: number
): Promise<PresignedUploadResponse> {
  const res = await fetch('/api/uploads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mime, size }),
  });

  if (!res.ok) {
    const err: ApiError = await res.json();
    throw new Error(err.error || 'Failed to get upload URL');
  }

  return res.json();
}

/**
 * Upload file directly to S3 using presigned URL
 */
export async function uploadToPresignedUrl(
  presignedUrl: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));

    xhr.open('PUT', presignedUrl);
    xhr.setRequestHeader('Content-Type', file.type);
    xhr.send(file);
  });
}

/**
 * Verify uploaded file MIME type
 */
export async function verifyUploadedFile(fileId: string): Promise<void> {
  const res = await fetch('/api/uploads/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId }),
  });

  if (!res.ok) {
    const err: ApiError = await res.json();
    throw new Error(err.error || 'MIME verification failed');
  }
}

/**
 * Create a job for processing uploaded file
 */
export async function createJob(
  fileId: string,
  tool: string,
  params: Record<string, any> = {}
): Promise<CreateJobResponse> {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileId, tool, params }),
  });

  if (!res.ok) {
    const err: ApiError = await res.json();
    throw new Error(err.error || 'Failed to create job');
  }

  return res.json();
}

/**
 * Get job status and result
 */
export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
  const res = await fetch(`/api/jobs/${jobId}`);

  if (!res.ok) {
    const err: ApiError = await res.json();
    throw new Error(err.error || 'Failed to get job status');
  }

  return res.json();
}

/**
 * Complete upload flow: request presigned → upload → verify
 */
export async function uploadFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  // 1. Request presigned URL
  const { presignedUrl, fileId } = await requestPresignedUpload(file.type, file.size);

  // 2. Upload to S3
  await uploadToPresignedUrl(presignedUrl, file, onProgress);

  // 3. Verify MIME
  await verifyUploadedFile(fileId);

  return fileId;
}

/**
 * Error code translations
 */
export const ERROR_MESSAGES: Record<string, string> = {
  // Auth errors
  AUTH_001: 'Email already exists',
  AUTH_002: 'Invalid email or password format',
  AUTH_101: 'Invalid credentials',
  AUTH_RATE_LIMIT: 'Too many login attempts. Please try again later.',

  // Upload errors
  UPL_001: 'File size exceeds maximum allowed (20MB)',
  UPL_002: 'File type not allowed',
  UPLOAD_RATE_LIMIT: 'Too many uploads. Please wait a moment.',

  // Job errors
  JOB_001: 'File not found',
  JOB_002: 'Invalid tool',
  JOB_RATE_LIMIT: 'Too many jobs. Please wait a moment.',

  // Generic
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

/**
 * Get user-friendly error message from error code or message
 */
export function getErrorMessage(error: string | ApiError): string {
  const errorCode = typeof error === 'string' ? error : error.code;
  const errorMsg = typeof error === 'string' ? error : error.error;

  if (errorCode && ERROR_MESSAGES[errorCode]) {
    return ERROR_MESSAGES[errorCode];
  }

  return errorMsg || ERROR_MESSAGES.UNKNOWN_ERROR;
}
