import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/role-guard";
import { createPresignedDownload } from "@/lib/storage";
import { logAudit } from "@/lib/audit";
import { createErrorResponse } from "@/lib/middleware";
import { createLogger, logAccess } from "@/lib/logger";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
  const logger = createLogger({ requestId });
  const startTime = Date.now();

  try {
    const auth = await requireSession(req);
    if (!auth.ok) {
      logger.warn("Job status unauthorized");
      return auth.res;
    }

    const { id: jobId } = await params;
    const userId = auth.session.userId || auth.session.user?.id;
    const userRole = auth.session.user?.role || "user";

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      include: { file: true },
    });

    if (!job) {
      logger.warn("Job not found", { jobId });
      return createErrorResponse("JOB_001", "Job not found", 404, requestId);
    }

    if (userRole !== "admin" && userRole !== "support" && job.userId !== userId) {
      logger.warn("Forbidden job access", { jobId, userId, jobOwnerId: job.userId });
      return createErrorResponse("JOB_004", "Forbidden", 403, requestId);
    }

    const response: any = {
      jobId: job.id,
      tool: job.tool,
      status: job.status,
      progress: job.progress,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      finishedAt: job.finishedAt,
    };

    if (job.status === "success" && job.resultKey) {
      const { downloadUrl } = await createPresignedDownload(job.resultKey);
      response.resultUrl = downloadUrl;

      await logAudit({
        userId: userId || null,
        action: "job.result_accessed",
        resourceId: job.id,
        metadata: { tool: job.tool },
      });
      logger.info("Job result accessed", { jobId, tool: job.tool, userId });
    }

    if (job.status === "failed" && job.errorMessage) {
      response.errorMessage = job.errorMessage;
    }

    logger.info("Job status retrieved", { jobId, status: job.status, tool: job.tool });

    const duration = Date.now() - startTime;
    logAccess({
      requestId,
      method: req.method,
      path: req.nextUrl.pathname,
      statusCode: 200,
      duration,
      userId: userId || undefined,
      ip: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown",
      userAgent: req.headers.get("user-agent") || "unknown",
    });

    return NextResponse.json({
      success: true,
      data: response,
      requestId,
    });
  } catch (err) {
    logger.error("Get job error", { error: err instanceof Error ? err.message : String(err) });
    const error_response = createErrorResponse("JOB_500", "Internal server error", 500, requestId);

    const duration = Date.now() - startTime;
    logAccess({
      requestId,
      method: req.method,
      path: req.nextUrl.pathname,
      statusCode: 500,
      duration,
      ip: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "unknown",
      userAgent: req.headers.get("user-agent") || "unknown",
    });

    return error_response;
  }
}
