/**
 * Email service helper
 * Supports Resend (recommended) or SMTP via Nodemailer
 */

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<void> {
  console.log('📧 sendEmail called:', { to, subject, hasResendKey: !!process.env.RESEND_API_KEY });
  
  let lastError: Error | null = null;
  
  // Check if Resend is configured
  if (process.env.RESEND_API_KEY) {
    try {
      console.log('📧 Attempting to send email via Resend...');
      console.log('   To:', to);
      console.log('   API Key:', process.env.RESEND_API_KEY.substring(0, 10) + '...');
      
      // Dynamic import to avoid bundling issues if not installed
      const resendModule = await import('resend');
      const Resend = resendModule.Resend || (resendModule as any).default;
      const resend = new Resend(process.env.RESEND_API_KEY);
      
      const fromEmail = process.env.RESEND_FROM_EMAIL || process.env.EMAIL_FROM || 'onboarding@resend.dev';
      console.log('   From:', fromEmail);
      
      const result = await resend.emails.send({
        from: fromEmail,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''), // Fallback to plain text from HTML
      });
      
      console.log('📬 Resend API response:', {
        hasError: !!result.error,
        hasData: !!result.data,
        error: result.error,
        dataId: result.data?.id,
        fullResult: JSON.stringify(result, null, 2)
      });
      
      if (result.error) {
        let errorMsg = result.error.message || JSON.stringify(result.error) || 'Resend API error';
        
        // Provide helpful error message for domain verification issue
        if (errorMsg.includes('only send testing emails to your own email address') || 
            errorMsg.includes('verify a domain')) {
          errorMsg = `Resend domain verification required: ${errorMsg}. Please verify your domain at https://resend.com/domains and update RESEND_FROM_EMAIL in .env to use your verified domain.`;
        }
        
        console.error('❌ Resend API error:', result.error);
        lastError = new Error(errorMsg);
        throw lastError;
      }
      
      if (!result.data || !result.data.id) {
        console.warn('⚠️ Resend response missing data.id:', result);
        // Still consider it successful if no error - but log warning
      }
      
      console.log('✅ Email sent via Resend successfully!');
      console.log('   Email ID:', result.data?.id || 'N/A');
      console.log('   To:', to);
      console.log('   From:', fromEmail);
      return; // Success - exit early
    } catch (error: any) {
      console.error('❌ Resend error details:');
      console.error('   Error message:', error.message);
      console.error('   Error stack:', error.stack);
      console.error('   Full error:', JSON.stringify(error, null, 2));
      lastError = error instanceof Error ? error : new Error(String(error));
      // Continue to try SMTP if available, otherwise throw
    }
  }

  // Check if SMTP is configured (Nodemailer)
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      console.log('📧 Attempting to send email via SMTP...');
      console.log('   Host:', process.env.SMTP_HOST);
      console.log('   Port:', process.env.SMTP_PORT || '587');
      console.log('   User:', process.env.SMTP_USER);
      console.log('   Pass length:', process.env.SMTP_PASS?.length || 0, 'chars');
      console.log('   Pass preview:', process.env.SMTP_PASS?.substring(0, 4) + '...' + process.env.SMTP_PASS?.substring(process.env.SMTP_PASS.length - 4));
      
      const nodemailer = await import('nodemailer');
      const createTransport = nodemailer.default?.createTransport || nodemailer.createTransport;
      
      const transporter = createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to,
        subject,
        html,
        text: text || html.replace(/<[^>]*>/g, ''),
      });

      console.log('✅ Email sent via SMTP to:', to);
      return; // Success - exit early
    } catch (error: any) {
      console.error('❌ SMTP error:', error.message);
      
      // Provide helpful error message for Gmail authentication issues
      let errorMsg = error.message || 'SMTP error';
      if (errorMsg.includes('Invalid login') || errorMsg.includes('BadCredentials') || errorMsg.includes('535')) {
        errorMsg = `Gmail authentication failed. Please verify: 1) 2FA is enabled, 2) App Password is correct (16 chars, no spaces), 3) SMTP_USER matches your Gmail address. See docs/GMAIL_SMTP_SETUP.md for details. Original error: ${errorMsg}`;
      }
      
      lastError = new Error(errorMsg);
      // Continue to throw error
    }
  }

  // If we reach here, email sending failed
  if (lastError) {
    console.error('❌ All email services failed. Throwing error.');
    throw lastError;
  }

  // Fallback: No email service configured
  const errorMsg = 'No email service configured. Please set RESEND_API_KEY or SMTP settings in .env';
  console.error('❌', errorMsg);
  console.log('📧 Email would be sent (no email service configured):');
  console.log('To:', to);
  console.log('Subject:', subject);
  console.log('HTML:', html.substring(0, 200) + '...');
  if (text) console.log('Text:', text.substring(0, 200) + '...');
  console.log('\n💡 To send real emails, configure one of:');
  console.log('   1. Resend: Set RESEND_API_KEY and RESEND_FROM_EMAIL in .env');
  console.log('   2. SMTP: Set SMTP_HOST, SMTP_USER, SMTP_PASS in .env');
  console.log('   See docs/EMAIL_SETUP.md for details');
  throw new Error(errorMsg);
}

/**
 * Generate reset password email HTML
 */
export function generateResetPasswordEmail(resetUrl: string, userName?: string): { subject: string; html: string; text: string } {
  const subject = 'Reset Your Password - fileZen';
  const userNameText = userName ? ` ${userName}` : '';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
        <h1 style="color: white; margin: 0;">fileZen</h1>
      </div>
      <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
        <h2 style="color: #333; margin-top: 0;">Reset Your Password</h2>
        <p>Hello${userNameText},</p>
        <p>We received a request to reset your password for your fileZen account.</p>
        <p>Click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Reset Password</a>
        </div>
        <p>Or copy and paste this link into your browser:</p>
        <p style="word-break: break-all; color: #667eea;">${resetUrl}</p>
        <p style="color: #666; font-size: 14px; margin-top: 30px;">
          <strong>This link will expire in 1 hour.</strong>
        </p>
        <p style="color: #666; font-size: 14px;">
          If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.
        </p>
        <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
        <p style="color: #999; font-size: 12px; text-align: center;">
          © ${new Date().getFullYear()} fileZen. All rights reserved.
        </p>
      </div>
    </body>
    </html>
  `;

  const text = `
Reset Your Password - fileZen

Hello${userNameText},

We received a request to reset your password for your fileZen account.

Click this link to reset your password:
${resetUrl}

This link will expire in 1 hour.

If you didn't request a password reset, you can safely ignore this email. Your password will not be changed.

© ${new Date().getFullYear()} fileZen. All rights reserved.
  `.trim();

  return { subject, html, text };
}

