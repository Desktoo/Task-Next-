export type TaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface UserPublic {
  id: string;
  name: string | null;
  email: string;
  createdAt: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: TaskPriority;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiErrorResponse {
  error: string;
  details?: Record<string, string[] | undefined>;
}
