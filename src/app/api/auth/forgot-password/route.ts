import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { z } from "zod";
import { sendEmail, generateResetPasswordEmail } from "@/lib/email";
import { randomBytes } from "crypto";

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const json = await req.json();
      const parsed = forgotPasswordSchema.safeParse(json);

      if (!parsed.success) {
        logger.warn('Invalid forgot password input', { errors: parsed.error.issues });
        return createErrorResponse("AUTH_002", "Invalid email address", 400, requestId);
      }

      const { email } = parsed.data;
      const normalizedEmail = email.toLowerCase().trim();

      logger.info('Forgot password request', { 
        email: normalizedEmail,
        hasResendKey: !!process.env.RESEND_API_KEY,
        hasSmtp: !!(process.env.SMTP_HOST && process.env.SMTP_USER)
      });

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email: normalizedEmail },
        select: {
          id: true,
          email: true,
          name: true,
          passwordHash: true,
        },
      });

      logger.info('User lookup result', { 
        email: normalizedEmail,
        userFound: !!user,
        hasPasswordHash: !!user?.passwordHash,
        userId: user?.id
      });
      
      // Also log to console for easier debugging
      console.log('🔍 User lookup:', {
        email: normalizedEmail,
        userFound: !!user,
        hasPasswordHash: !!user?.passwordHash,
        userId: user?.id
      });

      // Check if user exists
      if (!user) {
        logger.warn('Password reset requested for non-existent user', { email: normalizedEmail });
        return createErrorResponse(
          "AUTH_404",
          "No account found with this email address",
          404,
          requestId
        );
      }

      // Check if user has password (not OAuth-only)
      if (!user.passwordHash) {
        logger.warn('Password reset requested for OAuth-only account', { 
          email: normalizedEmail,
          userId: user.id 
        });
        return createErrorResponse(
          "AUTH_400",
          "This account was created with social login (Google/Facebook). Please use that method to sign in, or contact support to set a password.",
          400,
          requestId
        );
      }

      // User exists and has password - proceed with reset
      if (user && user.passwordHash) {
        // Generate reset token
        const resetToken = randomBytes(32).toString('hex');
        const resetExpires = new Date();
        resetExpires.setHours(resetExpires.getHours() + 1); // 1 hour expiry

        // Save token to database
        await prisma.user.update({
          where: { id: user.id },
          data: {
            resetPasswordToken: resetToken,
            resetPasswordExpires: resetExpires,
          },
        });

        // Generate reset URL
        const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        // Send email
        try {
          logger.info('Sending password reset email', { 
            userId: user.id, 
            email: user.email,
            resetUrl: resetUrl.substring(0, 50) + '...',
            hasResendKey: !!process.env.RESEND_API_KEY,
            hasSmtp: !!(process.env.SMTP_HOST && process.env.SMTP_USER),
            resendFromEmail: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev'
          });
          
          const emailContent = generateResetPasswordEmail(resetUrl, user.name || undefined);
          
          logger.info('Email content generated', {
            subject: emailContent.subject,
            htmlLength: emailContent.html.length,
            textLength: emailContent.text.length
          });
          
          console.log('📧 About to call sendEmail...');
          await sendEmail({
            to: user.email,
            subject: emailContent.subject,
            html: emailContent.html,
            text: emailContent.text,
          });
          console.log('📧 sendEmail completed successfully');

          logger.info('✅ Password reset email sent successfully', { 
            userId: user.id, 
            email: user.email 
          });
        } catch (emailError: any) {
          console.error('❌ sendEmail threw an error:', emailError);
          logger.error('❌ Failed to send password reset email', { 
            userId: user.id, 
            email: user.email,
            error: emailError.message,
            errorName: emailError.name,
            stack: emailError.stack,
            fullError: JSON.stringify(emailError, Object.getOwnPropertyNames(emailError))
          });
          // If email fails, return error to user with helpful message
          let errorMessage = emailError.message || 'Unknown error';
          
          // Provide helpful guidance for Resend domain verification
          if (errorMessage.includes('only send testing emails to your own email address') || 
              errorMessage.includes('verify a domain')) {
            errorMessage = 'Email service requires domain verification. Please contact support or verify your domain in Resend dashboard.';
          }
          
          return createErrorResponse(
            "EMAIL_ERROR",
            `Failed to send reset email: ${errorMessage}. Please try again later or contact support.`,
            500,
            requestId
          );
        }
      }

      // Success - email sent
      return NextResponse.json({
        success: true,
        data: { 
          message: "Password reset link has been sent to your email address. Please check your inbox (and spam folder)." 
        },
        requestId,
      });
    } catch (err: any) {
      logger.error('Forgot password error', { 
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

