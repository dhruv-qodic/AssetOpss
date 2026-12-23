import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env';

interface SendPasswordResetEmailParams {
  to: string;
  fullName: string;
  resetUrl: string;
}

let cachedTransporter: Transporter | null = null;

function isSmtpConfigured(): boolean {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

async function getTransporter(): Promise<{ transporter: Transporter; isTestAccount: boolean }> {
  if (cachedTransporter) {
    return { transporter: cachedTransporter, isTestAccount: !isSmtpConfigured() };
  }

  if (isSmtpConfigured()) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE || env.SMTP_PORT === 465,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
    return { transporter: cachedTransporter, isTestAccount: false };
  }

  // Fallback for development/testing when SMTP credentials are not configured:
  // Create a disposable Ethereal test account so Nodemailer can still send & preview emails.
  const testAccount = await nodemailer.createTestAccount();
  cachedTransporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
  return { transporter: cachedTransporter, isTestAccount: true };
}

/**
 * Send a password reset email containing a one-time reset link.
 * Uses configured SMTP settings, or falls back to Ethereal/console logging in development.
 */
export async function sendPasswordResetEmail({
  to,
  fullName,
  resetUrl,
}: SendPasswordResetEmailParams): Promise<void> {
  const subject = 'Reset your AssetOps password';
  const text = [
    `Hi ${fullName || 'there'},`,
    '',
    'We received a request to reset your AssetOps account password.',
    `Click the link below to set a new password (valid for 15 minutes):`,
    resetUrl,
    '',
    'If you did not request a password reset, you can safely ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #0f172a;">
      <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 28px;">
        <h2 style="margin: 0 0 12px; font-size: 20px; color: #0f172a;">Reset your password</h2>
        <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.6; color: #475569;">
          Hi ${fullName || 'there'},
        </p>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #475569;">
          We received a request to reset the password for your AssetOps account. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong>.
        </p>
        <div style="margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #155DFC; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 8px;">
            Reset Password
          </a>
        </div>
        <p style="margin: 0 0 8px; font-size: 12px; color: #64748b;">
          Or copy and paste this URL into your browser:
        </p>
        <p style="margin: 0 0 20px; font-size: 12px; word-break: break-all; color: #155DFC;">
          ${resetUrl}
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="margin: 0; font-size: 12px; color: #94a3b8;">
          If you didn't request this password reset, you can safely ignore this email.
        </p>
      </div>
    </div>
  `;

  try {
    const { transporter, isTestAccount } = await getTransporter();
    const fromAddress =
      isSmtpConfigured() &&
      (!env.SMTP_FROM || env.SMTP_FROM === 'AssetOps <noreply@assetops.local>')
        ? `AssetOps Support <${env.SMTP_USER}>`
        : env.SMTP_FROM || 'AssetOps <noreply@assetops.local>';

    const info = await transporter.sendMail({
      from: fromAddress,
      to,
      subject,
      text,
      html,
    });

    if (isTestAccount) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.info(`[Email:Dev] Password reset link for ${to}: ${resetUrl}`);
      if (previewUrl) {
        console.info(`[Email:Dev] Ethereal preview URL: ${previewUrl}`);
      }
    } else {
      console.info(`[Email:SMTP] Password reset email sent to ${to} (messageId: ${info.messageId})`);
    }
  } catch (error) {
    if (env.NODE_ENV !== 'production' && !isSmtpConfigured()) {
      // If offline in dev and Ethereal is unreachable, still log the reset URL so local testing works
      console.warn(`[Email:Dev] Could not reach Ethereal SMTP (${(error as Error).message}).`);
      console.info(`[Email:Dev] Password reset link for ${to}: ${resetUrl}`);
      return;
    }
    console.error(`[Email:SMTP] Failed to send password reset email to ${to}:`, (error as Error).message);
    throw error;
  }
}
