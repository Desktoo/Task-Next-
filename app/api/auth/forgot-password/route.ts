import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { passwordResetTokensTable, usersTable } from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/mailer";
import { forgotPasswordSchema } from "@/lib/validators/auth";
import { jsonError } from "@/lib/api-response";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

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
      .where(eq(usersTable.email, email))
      .limit(1);

    if (user) {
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
    }

    return NextResponse.json({
      message:
        "If an account with that email exists, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("[POST /api/auth/forgot-password]", error);
    const message =
      error instanceof Error && error.message.includes("Email credentials")
        ? error.message
        : "Failed to send password reset email. Please try again later.";
    return jsonError(message, 500);
  }
}
