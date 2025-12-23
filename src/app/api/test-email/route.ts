import { NextRequest, NextResponse } from "next/server";
import { sendEmail, generateResetPasswordEmail } from "@/lib/email";

/**
 * Test endpoint to verify email service is working
 * Usage: POST /api/test-email with { email: "test@example.com" }
 */
export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    console.log('🧪 Testing email service...');
    console.log('   RESEND_API_KEY exists:', !!process.env.RESEND_API_KEY);
    console.log('   RESEND_FROM_EMAIL:', process.env.RESEND_FROM_EMAIL || 'not set');
    console.log('   SMTP_HOST exists:', !!process.env.SMTP_HOST);

    const testUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=test-token-123`;
    const emailContent = generateResetPasswordEmail(testUrl, 'Test User');

    await sendEmail({
      to: email,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text,
    });

    return NextResponse.json({
      success: true,
      message: "Test email sent! Check your inbox (and spam folder).",
      details: {
        to: email,
        service: process.env.RESEND_API_KEY ? 'Resend' : process.env.SMTP_HOST ? 'SMTP' : 'Console (not configured)',
      },
    });
  } catch (error: any) {
    console.error('Test email error:', error);
    return NextResponse.json(
      {
        error: "Failed to send test email",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

