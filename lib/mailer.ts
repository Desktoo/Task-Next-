import nodemailer from "nodemailer";

export const DEFAULT_SENDER_EMAIL = "akshtkri1463@gmail.com";

function createTransporter() {
  const user = (
    process.env.SMTP_USER ||
    process.env.GMAIL_USER ||
    DEFAULT_SENDER_EMAIL
  ).trim();

  const rawPass =
    process.env.SMTP_PASS ||
    process.env.GMAIL_APP_PASSWORD ||
    process.env.EMAIL_PASS ||
    process.env.MAIL_PASS;

  if (!rawPass) {
    throw new Error(
      "Email credentials missing: set GMAIL_APP_PASSWORD (or SMTP_PASS) in .env and restart the dev server."
    );
  }

  // Google displays 16-character App Passwords with spaces; strip them safely
  const pass = rawPass.replace(/\s+/g, "");

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });
}

export async function sendPasswordResetEmail(params: {
  to: string;
  resetUrl: string;
}) {
  const transporter = createTransporter();
  const senderEmail = (
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    DEFAULT_SENDER_EMAIL
  ).trim();

  const info = await transporter.sendMail({
    from: `TaskNext <${senderEmail}>`,
    to: params.to,
    subject: "Reset your TaskNext password",
    text: [
      "You requested a password reset for your TaskNext account.",
      "",
      "Reset your password using this link (expires in 1 hour):",
      params.resetUrl,
      "",
      "If you did not request this, you can safely ignore this email.",
    ].join("\n"),
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0e121c; color: #f1f5f9; border-radius: 16px;">
        <h2 style="margin: 0 0 12px; font-size: 22px; color: #ffffff;">Reset your TaskNext password</h2>
        <p style="margin: 0 0 24px; font-size: 14px; line-height: 1.6; color: #cbd5e1;">
          We received a request to reset the password for your TaskNext account. Click the button below to choose a new password. This link expires in 1 hour.
        </p>
        <a
          href="${params.resetUrl}"
          style="display: inline-block; padding: 12px 24px; background: #6366f1; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; border-radius: 10px;"
        >
          Reset Password
        </a>
        <p style="margin: 24px 0 0; font-size: 12px; line-height: 1.5; color: #94a3b8;">
          Or paste this link into your browser:<br />
          <a href="${params.resetUrl}" style="color: #818cf8; word-break: break-all;">${params.resetUrl}</a>
        </p>
        <p style="margin: 20px 0 0; font-size: 12px; color: #64748b;">
          If you didn&apos;t request a password reset, you can safely ignore this email.
        </p>
      </div>
    `,
  });

  console.info(
    `[mailer] Password reset email sent from ${senderEmail} to ${params.to} (messageId: ${info.messageId})`
  );

  return info;
}
