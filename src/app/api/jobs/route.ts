import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/role-guard";
import { consumeJobAttempt } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/auth";
import { enqueueJob } from "@/lib/queue";
import { logAudit } from "@/lib/audit";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { createJobSchema } from "@/lib/validation";
import { logJob, logRateLimit } from "@/lib/logger";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    // Optional authentication - allow both authenticated and anonymous jobs
    const auth = await requireSession(req);
    const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;

    // Rate limit: 60 jobs per minute per user/IP
    const limiterKey = `job:${userId || getClientIp(req) || "unknown"}`;
    const limit = await consumeJobAttempt(limiterKey);
    if (!limit.allowed) {
      logRateLimit({ identifier: limiterKey, limit: '60/min', userId: userId || undefined, ip: getClientIp(req) });
      return NextResponse.json(
        { success: false, error: { code: "JOB_RATE_LIMIT", message: "Too many job requests. Please try again later." }, requestId },
        { status: 429, headers: { "Retry-After": `${Math.ceil(limit.resetMs / 1000)}` } }
      );
    }

    const json = await req.json();
    const parsed = createJobSchema.safeParse(json);
    if (!parsed.success) {
      logger.warn('Invalid job creation request', { errors: parsed.error.issues });
      return createErrorResponse("JOB_003", "Invalid request body", 400, requestId);
    }

    const { fileId, tool, params } = parsed.data;

    // Check if file exists
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    });

    if (!file) {
      logger.warn('File not found for job creation', { fileId, tool });
      return createErrorResponse("JOB_001", "File not found", 404, requestId);
    }

    // Enforce ownership: chỉ chủ sở hữu (hoặc file anon) mới được tạo job
    if (file.userId && file.userId !== userId) {
      logger.warn('Job creation forbidden for foreign file', { fileId, tool, userId, ownerId: file.userId });
      return createErrorResponse("JOB_004", "Forbidden", 403, requestId);
    }
    if (!userId && file.userId) {
      logger.warn('Anonymous job creation forbidden for owned file', { fileId, tool });
      return createErrorResponse("JOB_004", "Forbidden", 403, requestId);
    }

    // Create job record
    const job = await prisma.job.create({
      data: {
        userId: userId || null,
        fileId,
        tool,
        paramsJson: params,
        status: "queued",
      },
    });

    // Enqueue job to Redis
    const priority = tool.startsWith("pdf") ? "high" : "low";
    await enqueueJob({
      jobId: job.id,
      fileId: job.fileId,
      tool: job.tool,
      params: params,
      priority,
    });

    // Audit log
    await logAudit({
      userId: userId || null,
      action: "job.created",
      resourceId: job.id,
      metadata: { tool, fileId },
    });

    logJob('created', { jobId: job.id, tool, fileId, userId: userId || undefined });
    logger.info('Job created and enqueued', { jobId: job.id, tool, fileId, priority });

    return NextResponse.json({
      success: true,
      data: {
        jobId: job.id,
        status: job.status,
        tool: job.tool,
      },
      requestId,
    });
  });
}
