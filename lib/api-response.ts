import { NextResponse } from "next/server";
import type { TaskRecord } from "@/db/schema";
import type { TaskItem } from "@/types";

export function serializeTask(task: TaskRecord): TaskItem {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    completed: task.completed,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.toISOString() : null,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
  };
}

export function jsonError(
  message: string,
  status: number,
  details?: Record<string, string[] | undefined>
) {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    { status }
  );
}

export function parseDueDate(value?: string | null): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === "") return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
