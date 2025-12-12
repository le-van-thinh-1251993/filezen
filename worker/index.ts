/**
 * Job Worker - Processes jobs from Redis queue
 * 
 * This worker should run as a separate process/service.
 * Start with: node --loader tsx worker/index.ts
 * Or use a process manager like PM2, Docker, or systemd
 */

import { dequeueJob, getQueueLength } from "../src/lib/queue";
import { prisma } from "../src/lib/prisma";
import { getFileFromStorage, createPresignedUpload } from "../src/lib/storage";
import { logAudit } from "../src/lib/audit";
import { logJob, createLogger } from "../src/lib/logger";
import { v4 as uuidv4 } from "uuid";
import { PDFDocument, degrees } from "pdf-lib";
import sharp from "sharp";

const logger = createLogger({ service: 'worker' });

const MAX_RETRIES = 3;
const POLL_INTERVAL_MS = 1000; // 1 second
const RETRY_DELAY_MS = 5000; // 5 seconds

interface JobContext {
  jobId: string;
  fileKey: string;
  tool: string;
  params: Record<string, any>;
  buffer: Buffer;
}

async function processJob(jobId: string, fileId: string, tool: string, params: Record<string, any>) {
  const jobLogger = logger.child({ jobId, fileId, tool });
  jobLogger.info('Job started', { params });
  logJob('started', { jobId, fileId, tool });

  // Update job status to processing
  await prisma.job.update({
    where: { id: jobId },
    data: {
      status: "processing",
      startedAt: new Date(),
    },
  });

  try {
    // Get file metadata
    const file = await prisma.file.findUnique({ where: { id: fileId } });
    if (!file) throw new Error("File not found");

    // Download file from S3
    jobLogger.info('Downloading file from S3', { uploadKey: file.uploadKey, sizeBytes: file.sizeBytes });
    const buffer = await getFileFromStorage(file.uploadKey, 100 * 1024 * 1024); // Max 100MB

    // Process based on tool
    const context: JobContext = {
      jobId,
      fileKey: file.uploadKey,
      tool,
      params,
      buffer,
    };

    const resultBuffer = await processToolJob(context);

    // Upload result to S3
    const resultKey = `results/${jobId}/${uuidv4()}`;
    const { uploadUrl } = await createPresignedUpload(resultKey, "application/octet-stream");

    // Upload result buffer
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": "application/octet-stream" },
      body: Buffer.from(resultBuffer),
    });

    if (!uploadResponse.ok) {
      throw new Error(`Upload failed: ${uploadResponse.statusText}`);
    }

    // Update job as success
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "success",
        progress: 100,
        resultKey,
        finishedAt: new Date(),
      },
    });

    const jobStartTime = await prisma.job.findUnique({ where: { id: jobId }, select: { startedAt: true } });
    const duration = jobStartTime?.startedAt ? Date.now() - new Date(jobStartTime.startedAt).getTime() : 0;
    jobLogger.info('Job completed successfully', { resultKey, duration });
    logJob('completed', { jobId, fileId, tool, userId: file.userId || undefined, duration });

    // Audit log
    await logAudit({
      userId: file.userId,
      action: "job.completed",
      resourceId: jobId,
      metadata: { tool, resultKey },
    });
  } catch (error: any) {
    jobLogger.error('Job processing error', { error: error.message, stack: error.stack });

    // Get current retry count
    const job = await prisma.job.findUnique({ where: { id: jobId } });
    const retryCount = (job?.retryCount || 0) + 1;

    if (retryCount < MAX_RETRIES) {
      // Retry
      jobLogger.warn('Job will retry', { retryCount, maxRetries: MAX_RETRIES, error: error.message });
      logJob('retried', { jobId, fileId, tool, retryCount, error: error.message });
      await prisma.job.update({
        where: { id: jobId },
        data: {
          retryCount,
          status: "queued", // Re-queue for retry
        },
      });

      // Re-enqueue after delay
      setTimeout(async () => {
        const { enqueueJob } = await import("../src/lib/queue");
        await enqueueJob({
          jobId,
          fileId,
          tool,
          params,
          priority: tool.startsWith("pdf") ? "high" : "low",
        });
      }, RETRY_DELAY_MS);
    } else {
      // Max retries reached - mark as failed
      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: "failed",
          errorMessage: error.message,
          finishedAt: new Date(),
        },
      });

      jobLogger.error('Job failed permanently', { retryCount, error: error.message });
      logJob('failed', { jobId, fileId, tool, userId: job?.userId || undefined, error: error.message, retryCount });

      // Audit log
      await logAudit({
        userId: job?.userId || null,
        action: "job.failed",
        resourceId: jobId,
        metadata: { tool, error: error.message, retryCount },
      });
    }
  }
}

async function processToolJob(context: JobContext): Promise<Buffer> {
  const { tool, buffer } = context;

  console.log(`[Worker] Processing tool: ${tool}`);

  switch (tool) {
    case "pdf-compress":
      return compressPdf(buffer);
    case "pdf-split":
      return splitPdf(buffer, context.params);
    case "pdf-edit":
      return rotatePdf(buffer, context.params);

    case "image-compress":
      return compressImage(buffer, context.params);
    case "image-resize":
      return resizeImage(buffer, context.params);
    case "image-convert":
      return convertImage(buffer, context.params);
    case "image-edit":
      return editImage(buffer, context.params);

    default:
      throw new Error(`Unknown or unsupported tool: ${tool}`);
  }
}

function parsePageRange(range: string, totalPages: number): number[] {
  const indices = new Set<number>();
  range
    .split(",")
    .map((part) => part.trim())
    .forEach((part) => {
      if (!part) return;
      const [startStr, endStr] = part.split("-").map((p) => p.trim());
      const start = Number(startStr);
      const end = endStr ? Number(endStr) : start;
      if (Number.isInteger(start) && Number.isInteger(end)) {
        const from = Math.max(1, start);
        const to = Math.min(totalPages, end);
        for (let i = from; i <= to; i++) indices.add(i - 1);
      }
    });
  return Array.from(indices).sort((a, b) => a - b);
}

async function compressPdf(input: Buffer): Promise<Buffer> {
  const pdf = await PDFDocument.load(input);
  const out = await pdf.save({ useObjectStreams: true });
  return Buffer.from(out);
}

async function splitPdf(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const range = typeof params?.pageRange === "string" ? params.pageRange : "";
  const pdfDoc = await PDFDocument.load(input);
  const indices = parsePageRange(range, pdfDoc.getPageCount());
  if (!indices.length) {
    throw new Error("Invalid or empty page range");
  }
  const newDoc = await PDFDocument.create();
  const copied = await newDoc.copyPages(pdfDoc, indices);
  copied.forEach((p) => newDoc.addPage(p));
  return Buffer.from(await newDoc.save());
}

async function rotatePdf(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const rotation = Number(params?.rotation || 0);
  const pdfDoc = await PDFDocument.load(input);
  pdfDoc.getPages().forEach((page) => {
    page.setRotation(degrees(page.getRotation().angle + rotation));
  });
  return Buffer.from(await pdfDoc.save());
}

async function compressImage(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const quality = Math.max(1, Math.min(100, Number(params?.quality || 80)));
  return sharp(input).jpeg({ quality, mozjpeg: true }).toBuffer();
}

async function resizeImage(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const width = Number(params?.width);
  const height = Number(params?.height);
  const maintainRatio = params?.maintainRatio !== false;
  if (!Number.isFinite(width) || !Number.isFinite(height)) {
    throw new Error("Invalid width/height");
  }
  return sharp(input)
    .resize({
      width,
      height,
      fit: maintainRatio ? "inside" : "fill",
    })
    .toBuffer();
}

async function convertImage(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const format = (params?.format as string) || "png";
  const pipeline = sharp(input);
  if (format === "jpg" || format === "jpeg") return pipeline.jpeg().toBuffer();
  if (format === "png") return pipeline.png().toBuffer();
  if (format === "webp") return pipeline.webp().toBuffer();
  throw new Error("Unsupported image format");
}

async function editImage(input: Buffer, params: Record<string, any>): Promise<Buffer> {
  const rotate = Number(params?.rotate || 0);
  const flip = Boolean(params?.flip);
  const grayscale = Boolean(params?.grayscale);

  let pipeline = sharp(input);
  if (rotate) pipeline = pipeline.rotate(rotate);
  if (flip) pipeline = pipeline.flop();
  if (grayscale) pipeline = pipeline.grayscale();

  return pipeline.toBuffer();
}

async function workerLoop() {
  logger.info("Worker started", { pollInterval: POLL_INTERVAL_MS, maxRetries: MAX_RETRIES });

  while (true) {
    try {
      // Check queue length
      const queueLength = await getQueueLength();
      if (queueLength > 0) {
        logger.info("Queue status", { queueLength });
      }

      // Dequeue job (high priority first)
      const job = await dequeueJob("high");

      if (job) {
        await processJob(job.jobId, job.fileId, job.tool, job.params);
      } else {
        // No jobs, wait before polling again
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
      }
    } catch (error: any) {
      logger.error("Worker loop error", { error: error.message, stack: error.stack });
      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }
  }
}

// Start worker
if (require.main === module) {
  workerLoop().catch((err) => {
    console.error("[Worker] Fatal error:", err);
    process.exit(1);
  });
}

export { workerLoop, processJob };
