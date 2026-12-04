import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { and, asc, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { tasksTable } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth";
import { createTaskSchema, priorityEnum } from "@/lib/validators/task";
import { jsonError, parseDueDate, serializeTask } from "@/lib/api-response";

export async function GET(request: NextRequest) {
  const session = await getSessionFromCookies();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const { searchParams } = request.nextUrl;
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const query = searchParams.get("q")?.trim();

    const conditions: SQL[] = [eq(tasksTable.userId, session.userId)];

    if (status === "active") {
      conditions.push(eq(tasksTable.completed, false));
    } else if (status === "completed") {
      conditions.push(eq(tasksTable.completed, true));
    }

    if (priority && priorityEnum.safeParse(priority).success) {
      conditions.push(
        eq(tasksTable.priority, priority as "LOW" | "MEDIUM" | "HIGH")
      );
    }

    if (query) {
      const pattern = `%${query}%`;
      const searchCond = or(
        ilike(tasksTable.title, pattern),
        ilike(tasksTable.description, pattern)
      );
      if (searchCond) conditions.push(searchCond);
    }

    const tasks = await db
      .select()
      .from(tasksTable)
      .where(and(...conditions))
      .orderBy(asc(tasksTable.completed), desc(tasksTable.createdAt));

    return NextResponse.json({
      tasks: tasks.map(serializeTask),
    });
  } catch (error) {
    console.error("[GET /api/tasks]", error);
    return jsonError("Failed to fetch tasks", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonError("Invalid JSON request body", 400);
    }

    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        "Validation failed",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    const { title, description, priority, dueDate } = parsed.data;

    const [task] = await db
      .insert(tasksTable)
      .values({
        title,
        description: description || null,
        priority,
        dueDate: parseDueDate(dueDate) ?? null,
        userId: session.userId,
      })
      .returning();

    return NextResponse.json({ task: serializeTask(task) }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/tasks]", error);
    return jsonError("Failed to create task", 500);
  }
}
