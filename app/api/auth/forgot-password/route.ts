import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { passwordResetTokensTable, usersTable } from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { jsonError } from "@/lib/api-response";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function getErrorDetail(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Failed to send password reset email. Please try again later.";
  }

  const msg = error.message || "";
  const code = (error as { code?: string }).code;

  if (msg.includes("Email credentials missing")) {
    return msg;
  }

  if (
    code === "EAUTH" ||
    msg.includes("535") ||
    msg.includes("Invalid login") ||
    msg.includes("Username and Password not accepted")
  ) {
    return "Gmail SMTP authentication failed. Make sure GMAIL_APP_PASSWORD in .env is a valid 16-character Google App Password for akshtkri1463@gmail.com (not your regular Gmail password) and restart the server.";
  }

  if (msg.includes("password_reset_tokens") && msg.includes("does not exist")) {
    return "Database table password_reset_tokens is missing. Run `npm run db:push` to sync your Drizzle schema.";
  }

  if (process.env.NODE_ENV !== "production") {
    return `Failed to send reset email: ${msg}`;
  }

  return "Failed to send password reset email. Please try again later.";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonError("Invalid JSON request body", 400);
    }

    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        "Validation failed",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    const { email } = parsed.data;

    const [user] = await db
      .select({ id: usersTable.id, email: usersTable.email })
      .from(usersTable)
      .where(ilike(usersTable.email, email))
      .limit(1);

    if (!user) {
      console.warn(
        `[POST /api/auth/forgot-password] No user found for email: ${email}`
      );
      return jsonError(
        "No account found with this email address. Please sign up first.",
        404
      );
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    // Invalidate any previous reset tokens for this user
    await db
      .delete(passwordResetTokensTable)
      .where(eq(passwordResetTokensTable.userId, user.id));

    await db.insert(passwordResetTokensTable).values({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      request.nextUrl.origin;
    const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    await sendPasswordResetEmail({
      to: user.email,
      resetUrl,
    });

    return NextResponse.json({
      message: `Password reset link sent to ${user.email}. Check your inbox (and spam folder).`,
    });
  } catch (error) {
    console.error("[POST /api/auth/forgot-password]", error);
    return jsonError(getErrorDetail(error), 500);
  }
}
