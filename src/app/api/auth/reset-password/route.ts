import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { z } from "zod";

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const json = await req.json();
      const parsed = resetPasswordSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid reset password input', { errors: parsed.error.issues });
        return createErrorResponse("AUTH_002", "Invalid input format", 400, requestId);
      }

      const { token, password } = parsed.data;

      // Find user with valid reset token
      const user = await prisma.user.findFirst({
        where: {
          resetPasswordToken: token,
          resetPasswordExpires: {
            gt: new Date(), // Token not expired
          },
        },
        select: {
          id: true,
          email: true,
        },
      });

      if (!user) {
        logger.warn('Invalid or expired reset token', { token: token.substring(0, 10) + '...' });
        return createErrorResponse("AUTH_400", "Invalid or expired reset token", 400, requestId);
      }

      // Hash new password
      const passwordHash = await hashPassword(password);

      // Update password and clear reset token
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      });

      logger.info('Password reset successfully', { userId: user.id, email: user.email });

      return NextResponse.json({
        success: true,
        data: { message: "Password has been reset successfully" },
        requestId,
      });
    } catch (err: any) {
      logger.error('Reset password error', { 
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

