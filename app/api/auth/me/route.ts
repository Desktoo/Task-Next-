import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getSessionFromCookies } from "@/lib/auth";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import { jsonError } from "@/lib/api-response";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const [user] = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .where(eq(usersTable.id, session.userId))
      .limit(1);

    if (!user) {
      return jsonError("Unauthorized", 401);
    }

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[GET /api/auth/me]", error);
    return jsonError("Failed to load user session", 500);
  }
}
