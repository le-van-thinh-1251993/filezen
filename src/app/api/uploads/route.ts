import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { createPresignedUpload } from "@/lib/storage";
import { requireSession } from "@/lib/role-guard";
import { consumeUploadAttempt } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { uploadRequestSchema, validateMimeType } from "@/lib/validation";
import { logRateLimit } from "@/lib/logger";

const MAX_UPLOAD_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 20 * 1024 * 1024); // 20MB default

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      // Optional authentication - allow both authenticated and anonymous uploads
      const auth = await requireSession(req);
      const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;

      // Rate limit: 20 uploads per minute per user/IP
      const clientIp = getClientIp(req);
      const limiterKey = `upload:${userId || clientIp || "unknown"}`;
      const limit = await consumeUploadAttempt(limiterKey);
      
      if (!limit.allowed) {
        logger.warn('Upload rate limit hit', { userId, ip: clientIp });
        logRateLimit({ identifier: limiterKey, limit: 'upload', ip: clientIp, userId: userId || undefined });
        const res = createErrorResponse("UPL_RATE_LIMIT", "Too many upload requests. Please try again later.", 429, requestId);
        res.headers.set("Retry-After", `${Math.ceil(limit.resetMs / 1000)}`);
        return res;
      }

      const json = await req.json();
      const parsed = uploadRequestSchema.safeParse(json);
      
      if (!parsed.success) {
        logger.warn('Invalid upload request', { errors: parsed.error.issues });
        return createErrorResponse("UPL_002", "Invalid MIME or size", 400, requestId);
      }

      const { mime, size } = parsed.data;

      if (size > MAX_UPLOAD_BYTES) {
        logger.warn('File too large', { size, maxSize: MAX_UPLOAD_BYTES });
        return createErrorResponse("UPL_001", "File too large", 413, requestId);
      }

      if (!validateMimeType(mime)) {
        logger.warn('MIME not allowed', { mime });
        return createErrorResponse("UPL_002", "MIME not allowed", 400, requestId);
      }

      const uploadKey = `uploads/${userId || "anon"}/${uuidv4()}`;
      const { uploadUrl } = await createPresignedUpload(uploadKey, mime);

      const file = await prisma.file.create({
        data: {
          userId: userId || null,
          uploadKey,
          mimeType: mime,
          sizeBytes: BigInt(size),
          status: "uploaded",
        },
      });

      logger.info('Upload presigned URL created', { fileId: file.id, uploadKey, mime, size });

      return NextResponse.json({
        success: true,
        data: {
          fileId: file.id,
          uploadUrl,
          uploadKey,
        },
        requestId,
      });
    } catch (err: any) {
      logger.error('Upload presign error', { error: err.message, stack: err.stack });
      return createErrorResponse("UPL_500", "Internal server error", 500, requestId);
    }
  });
}
