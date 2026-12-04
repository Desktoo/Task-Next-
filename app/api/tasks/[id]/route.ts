import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { tasksTable } from "@/db/schema";
import { getSessionFromCookies } from "@/lib/auth";
import { updateTaskSchema } from "@/lib/validators/task";
import { jsonError, parseDueDate, serializeTask } from "@/lib/api-response";

interface TaskRouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: TaskRouteParams) {
  const session = await getSessionFromCookies();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }

  try {
    const { id } = await params;

    const [task] = await db
      .select()
      .from(tasksTable)
      .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, session.userId)))
      .limit(1);

    if (!task) {
      return jsonError("Task not found", 404);
    }

    return NextResponse.json({ task: serializeTask(task) });
  } catch (error) {
    console.error("[GET /api/tasks/[id]]", error);
    return jsonError("Failed to fetch task", 500);
  }
}

export async function PATCH(request: NextRequest, { params }: TaskRouteParams) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const { id } = await params;
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return jsonError("Invalid JSON request body", 400);
    }

    const parsed = updateTaskSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(
        "Validation failed",
        400,
        parsed.error.flatten().fieldErrors
      );
    }

    const { title, description, completed, priority, dueDate } = parsed.data;
    const parsedDueDate = parseDueDate(dueDate);

    const [updated] = await db
      .update(tasksTable)
      .set({
        ...(title !== undefined ? { title } : {}),
        ...(description !== undefined ? { description: description || null } : {}),
        ...(completed !== undefined ? { completed } : {}),
        ...(priority !== undefined ? { priority } : {}),
        ...(parsedDueDate !== undefined ? { dueDate: parsedDueDate } : {}),
        updatedAt: new Date(),
      })
      .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, session.userId)))
      .returning();

    if (!updated) {
      return jsonError("Task not found", 404);
    }

    return NextResponse.json({ task: serializeTask(updated) });
  } catch (error) {
    console.error("[PATCH /api/tasks/[id]]", error);
    return jsonError("Failed to update task", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: TaskRouteParams
) {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return jsonError("Unauthorized", 401);
    }

    const { id } = await params;

    const deleted = await db
      .delete(tasksTable)
      .where(and(eq(tasksTable.id, id), eq(tasksTable.userId, session.userId)))
      .returning({ id: tasksTable.id });

    if (deleted.length === 0) {
      return jsonError("Task not found", 404);
    }

    return NextResponse.json({ message: "Task deleted", id });
  } catch (error) {
    console.error("[DELETE /api/tasks/[id]]", error);
    return jsonError("Failed to delete task", 500);
  }
}
