import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { extractSessionToken, validateSession, hashPassword, verifyPassword, getClientIp } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { z } from "zod";

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const token = extractSessionToken(req);
      const session = await validateSession(token);

      if (!session || !session.user) {
        logger.warn('Change password - unauthorized');
        return createErrorResponse("AUTH_401", "Unauthorized", 401, requestId);
      }

      const json = await req.json();
      const parsed = changePasswordSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid change password input', { errors: parsed.error.issues });
        return createErrorResponse("AUTH_002", "Invalid input format", 400, requestId);
      }

      const { currentPassword, newPassword } = parsed.data;

      // Get user with password hash
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          id: true,
          email: true,
          passwordHash: true,
        },
      });

      if (!user) {
        logger.error('User not found for password change', { userId: session.user.id });
        return createErrorResponse("AUTH_404", "User not found", 404, requestId);
      }

      // Check if user has a password (not OAuth-only)
      if (!user.passwordHash) {
        logger.warn('Change password - user has no password hash (OAuth-only)', { userId: user.id });
        return createErrorResponse("AUTH_400", "Cannot change password for OAuth-only accounts", 400, requestId);
      }

      // Verify current password
      const isCurrentPasswordValid = await verifyPassword(user.passwordHash, currentPassword);
      if (!isCurrentPasswordValid) {
        logger.warn('Change password - wrong current password', { userId: user.id, email: user.email });
        return createErrorResponse("AUTH_101", "Current password is incorrect", 401, requestId);
      }

      // Hash new password
      const newPasswordHash = await hashPassword(newPassword);

      // Update password
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash: newPasswordHash,
        },
      });

      logger.info('Password changed successfully', { userId: user.id, email: user.email, ip: getClientIp(req) });

      return NextResponse.json({
        success: true,
        data: { message: "Password changed successfully" },
        requestId,
      });
    } catch (err: any) {
      logger.error('Change password error', { 
        error: err.message, 
        stack: err.stack 
      });
      return createErrorResponse(
        "AUTH_500", 
        `Internal server error: ${err.message || 'Unknown error'}`,
        500, 
        requestId
      );
    }
  });
}

