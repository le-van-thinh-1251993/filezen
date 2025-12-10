import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/role-guard";
import { getFileFromStorage, verifyMimeType } from "@/lib/storage";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { verifyUploadSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const auth = await requireSession(req);
      if (!auth.ok) return auth.res;
      const userId = auth.session.userId || auth.session.user?.id;

      const json = await req.json();
      const parsed = verifyUploadSchema.safeParse(json);
      if (!parsed.success) {
        logger.warn('Invalid verify request', { errors: parsed.error.issues });
        return createErrorResponse("VRF_002", "Invalid fileId", 400, requestId);
      }

      const { fileId } = parsed.data;

      // Get file record from database
      const file = await prisma.file.findUnique({
        where: { id: fileId },
      });

      if (!file) {
        logger.warn('File not found for verification', { fileId });
        return createErrorResponse("VRF_001", "File not found", 404, requestId);
      }

      // Check ownership (user can only verify their own files, admin can verify all)
      const userRole = auth.session.user?.role || "user";
      if (userRole !== "admin" && file.userId !== userId) {
        logger.warn('Forbidden file verification attempt', { fileId, userId, fileOwnerId: file.userId });
        return createErrorResponse("VRF_003", "Forbidden", 403, requestId);
      }

      // Download file header from storage and verify MIME type
      const buffer = await getFileFromStorage(file.uploadKey, 8192); // Read first 8KB for magic bytes
      const actualMime = await verifyMimeType(buffer);

      // Check if actual MIME matches declared MIME
      const declaredMime = file.mimeType || "";
      const isValid = actualMime === declaredMime || actualMime.startsWith(declaredMime.split("/")[0]);

      // Update file status
      const newStatus = isValid ? "verified" : "invalid_mime";
      await prisma.file.update({
        where: { id: fileId },
        data: {
          status: newStatus,
          mimeType: actualMime, // Update to actual MIME
        },
      });

      logger.info('MIME verification completed', { fileId, declaredMime, actualMime, isValid, status: newStatus });

      return NextResponse.json({
        success: true,
        data: {
          fileId: file.id,
          declaredMime,
          actualMime,
          isValid,
          status: newStatus,
        },
        requestId,
      });
    } catch (err: any) {
      logger.error('Verify MIME error', { error: err.message, stack: err.stack });
      return createErrorResponse("VRF_500", "Internal server error", 500, requestId);
    }
  });
}
