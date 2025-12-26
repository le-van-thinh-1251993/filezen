/**
 * Helper functions to track jobs for direct API routes
 * This allows all tools (not just job-based ones) to be tracked in queue monitoring
 */

import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { createPresignedUpload } from "@/lib/storage";
import { logAudit } from "@/lib/audit";

export interface JobTrackerOptions {
  userId: string | null;
  tool: string;
  file?: File | null;
  params?: Record<string, any>;
}

export interface JobTrackerResult {
  jobId: string;
  fileId: string | null;
  cleanup: () => Promise<void>;
}

/**
 * Create a job record for tracking API route usage
 * Returns jobId and cleanup function
 */
export async function createJobTracker({
  userId,
  tool,
  file,
  params = {},
}: JobTrackerOptions): Promise<JobTrackerResult | null> {
  try {
    let fileId: string;

    // Create file record - always create one (required by schema)
    if (file) {
      const uploadKey = `uploads/${userId || "anon"}/${uuidv4()}`;
      const dbFile = await prisma.file.create({
        data: {
          userId: userId || null,
          uploadKey,
          mimeType: file.type,
          sizeBytes: BigInt(file.size),
          status: "uploaded",
        },
      });
      fileId = dbFile.id;
    } else {
      // Create placeholder file record if no file provided (required by schema)
      const uploadKey = `placeholders/${userId || "anon"}/${uuidv4()}`;
      const dbFile = await prisma.file.create({
        data: {
          userId: userId || null,
          uploadKey,
          mimeType: "application/octet-stream",
          sizeBytes: BigInt(0),
          status: "placeholder",
        },
      });
      fileId = dbFile.id;
    }

    // Create job record with status "processing" (since we process immediately)
    const job = await prisma.job.create({
      data: {
        userId: userId || null,
        fileId,
        tool,
        paramsJson: params,
        status: "processing",
        startedAt: new Date(),
      },
    });

    // Audit log
    await logAudit({
      userId: userId || null,
      action: "job.created",
      resourceId: job.id,
      metadata: { tool, fileId },
    });

    return {
      jobId: job.id,
      fileId,
      cleanup: async () => {
        // Cleanup function - can be used to update job status
      },
    };
  } catch (error) {
    console.error("Failed to create job tracker:", error);
    return null;
  }
}

/**
 * Update job status to success
 */
export async function updateJobSuccess(
  jobId: string,
  resultKey?: string | null
): Promise<void> {
  try {
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "success",
        progress: 100,
        resultKey: resultKey || null,
        finishedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Failed to update job success:", error);
  }
}

/**
 * Update job status to failed
 */
export async function updateJobFailed(
  jobId: string,
  errorMessage: string
): Promise<void> {
  try {
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "failed",
        errorMessage,
        finishedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Failed to update job failed:", error);
  }
}

/**
 * Upload result buffer to S3 and return resultKey
 */
export async function uploadJobResult(
  jobId: string,
  buffer: Buffer,
  contentType: string = "application/octet-stream"
): Promise<string | null> {
  try {
    const resultKey = `results/${jobId}/${uuidv4()}`;
    const { uploadUrl } = await createPresignedUpload(resultKey, contentType);

    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: buffer as any,
    });

    if (!uploadResponse.ok) {
      console.error("Failed to upload result to S3:", uploadResponse.status);
      return null;
    }

    return resultKey;
  } catch (error) {
    console.error("Failed to upload job result:", error);
    return null;
  }
}

