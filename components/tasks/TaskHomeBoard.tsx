"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Circle,
  ListTodo,
  Loader2,
  LogOut,
  Plus,
  Search,
} from "lucide-react";
import type { TaskItem, TaskPriority, UserPublic } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TaskCard } from "@/components/tasks/TaskCard";
import {
  TaskDialog,
  type TaskDialogValues,
} from "@/components/tasks/TaskDialog";

interface TaskHomeBoardProps {
  user: UserPublic;
  initialTasks: TaskItem[];
}

type StatusFilter = "all" | "active" | "completed";
type PriorityFilter = "ALL" | TaskPriority;

export function TaskHomeBoard({ user, initialTasks }: TaskHomeBoardProps) {
  const router = useRouter();
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [newlyAddedId, setNewlyAddedId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [signingOut, setSigningOut] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, active, percent };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      if (statusFilter === "active" && task.completed) return false;
      if (statusFilter === "completed" && !task.completed) return false;
      if (priorityFilter !== "ALL" && task.priority !== priorityFilter)
        return false;
      if (q) {
        const inTitle = task.title.toLowerCase().includes(q);
        const inDesc = (task.description ?? "").toLowerCase().includes(q);
        if (!inTitle && !inDesc) return false;
      }
      return true;
    });
  }, [tasks, statusFilter, priorityFilter, searchQuery]);

  const openCreateDialog = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const openEditDialog = (task: TaskItem) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const handleDialogSubmit = async (values: TaskDialogValues) => {
    setErrorBanner(null);

    if (editingTask) {
      const res = await fetch(`/api/tasks/${editingTask.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: values.title,
          description: values.description || null,
          priority: values.priority,
          dueDate: values.dueDate || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to update task.");
      }
      setTasks((prev) =>
        prev.map((item) => (item.id === editingTask.id ? data.task : item))
      );
      return;
    }

    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: values.title,
        description: values.description || null,
        priority: values.priority,
        dueDate: values.dueDate || null,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Failed to create task.");
    }

    setNewlyAddedId(data.task.id);
    setTasks((prev) => [data.task, ...prev]);

    // Ensure the newly created card is immediately visible if user was on Completed tab
    if (statusFilter === "completed") {
      setStatusFilter("all");
    }
  };

  const handleToggleComplete = async (task: TaskItem) => {
    const nextCompleted = !task.completed;
    setErrorBanner(null);

    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, completed: nextCompleted } : item
      )
    );

    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: nextCompleted }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to update task.");
      }
      setTasks((prev) =>
        prev.map((item) => (item.id === task.id ? data.task : item))
      );
    } catch (err) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? { ...item, completed: task.completed } : item
        )
      );
      setErrorBanner(
        err instanceof Error ? err.message : "Failed to update task."
      );
    }
  };

  const handleDelete = async (id: string) => {
    setErrorBanner(null);
    setDeletingIds((prev) => new Set(prev).add(id));

    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete task.");
      }
      setTasks((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : "Failed to delete task."
      );
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Subtle Ambient Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="bg-grid-pattern absolute inset-0 opacity-40" />
        <div className="absolute -top-28 left-1/3 h-[380px] w-[380px] rounded-full bg-indigo-600/15 blur-[130px]" />
      </div>

      {/* Top Navigation with Top-Right Add Task Button */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#07080d]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/home"
              className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-lg shadow-indigo-500/20">
                <CheckSquare className="h-5 w-5 text-white" strokeWidth={2.4} />
              </span>
              <span>
                Task<span className="text-indigo-400">Next</span>
              </span>
            </Link>

            <div className="hidden border-l border-white/10 pl-4 md:block">
              <p className="text-xs font-medium text-slate-200">
                {user.name || "Workspace"}
              </p>
              <p className="text-[11px] text-muted-foreground">{user.email}</p>
            </div>
          </div>

          {/* Top-right actions: Sign out + prominent Add Task button */}
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              {signingOut ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <LogOut className="size-3.5" />
              )}
              <span className="hidden sm:inline">Sign out</span>
            </Button>

            <Button
              type="button"
              size="sm"
              onClick={openCreateDialog}
              className="bg-gradient-to-r from-indigo-500 to-violet-500 px-4 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
            >
              <Plus className="size-4" />
              <span>Add Task</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {user.name ? `${user.name.split(" ")[0]}'s Task Board` : "My Tasks"}
          </h1>
          <p className="text-sm text-muted-foreground">
            View all your tasks as cards, check them off when complete, or click{" "}
            <span className="font-medium text-indigo-300">Add Task</span> in the
            top right to create a new card.
          </p>
        </div>

        {/* Summary Stat Cards */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          <Card className="bg-card/85">
            <CardHeader className="flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Tasks
              </CardTitle>
              <ListTodo className="size-4 text-indigo-400" />
            </CardHeader>
            <CardContent className="pb-5">
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </CardContent>
          </Card>

          <Card className="bg-card/85">
            <CardHeader className="flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Active
              </CardTitle>
              <Circle className="size-4 text-amber-400" />
            </CardHeader>
            <CardContent className="pb-5">
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </CardContent>
          </Card>

          <Card className="bg-card/85">
            <CardHeader className="flex-row items-center justify-between pb-1">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Completed
              </CardTitle>
              <CheckCircle2 className="size-4 text-emerald-400" />
            </CardHeader>
            <CardContent className="pb-5">
              <div className="flex items-baseline justify-between">
                <p className="text-2xl font-bold text-white">
                  {stats.completed}
                </p>
                <span className="font-mono text-xs text-emerald-400">
                  {stats.percent}%
                </span>
              </div>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500"
                  style={{ width: `${stats.percent}%` }}
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Error Banner */}
        {errorBanner && (
          <div
            role="alert"
            className="mt-5 flex items-center gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="size-4 shrink-0 text-rose-400" />
            <span>{errorBanner}</span>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as StatusFilter)}
          >
            <TabsList>
              <TabsTrigger value="all">All ({stats.total})</TabsTrigger>
              <TabsTrigger value="active">Active ({stats.active})</TabsTrigger>
              <TabsTrigger value="completed">
                Completed ({stats.completed})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-1 items-center gap-2.5 sm:max-w-md sm:justify-end">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tasks..."
                className="h-9 pl-9 text-xs"
              />
            </div>

            <Select
              value={priorityFilter}
              onValueChange={(value) =>
                setPriorityFilter(value as PriorityFilter)
              }
            >
              <SelectTrigger
                aria-label="Filter by priority"
                className="h-9 w-[145px] text-xs"
              >
                <SelectValue placeholder="All priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All priorities</SelectItem>
                <SelectItem value="HIGH">High priority</SelectItem>
                <SelectItem value="MEDIUM">Medium priority</SelectItem>
                <SelectItem value="LOW">Low priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Task Cards Grid */}
        <section className="mt-6">
          {filteredTasks.length === 0 ? (
            <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
                <CheckSquare className="size-6" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-white">
                {tasks.length === 0
                  ? "No tasks yet"
                  : "No tasks match your filters"}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">
                {tasks.length === 0
                  ? "Click the Add Task button in the top right corner to create your first task card."
                  : "Try clearing your search or switching back to the All tab."}
              </p>
              {tasks.length === 0 && (
                <Button onClick={openCreateDialog} className="mt-5">
                  <Plus className="size-4" />
                  Add your first task
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  isNew={task.id === newlyAddedId}
                  isDeleting={deletingIds.has(task.id)}
                  onToggleComplete={handleToggleComplete}
                  onEdit={openEditDialog}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {dialogOpen && (
        <TaskDialog
          key={editingTask?.id ?? "new-task"}
          open={dialogOpen}
          initialTask={editingTask}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) setEditingTask(null);
          }}
          onSubmit={handleDialogSubmit}
        />
      )}
    </div>
  );
}
