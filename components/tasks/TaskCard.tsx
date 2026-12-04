"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Calendar, CheckCircle2, Loader2, Pencil, Trash2 } from "lucide-react";
import type { TaskItem } from "@/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TaskCardProps {
  task: TaskItem;
  isNew?: boolean;
  isDeleting: boolean;
  onToggleComplete: (task: TaskItem) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_VARIANT: Record<
  TaskItem["priority"],
  "destructive" | "warning" | "secondary"
> = {
  HIGH: "destructive",
  MEDIUM: "warning",
  LOW: "secondary",
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function TaskCard({
  task,
  isNew = false,
  isDeleting,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNew || !cardRef.current) return;
    gsap.fromTo(
      cardRef.current,
      { y: 18, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: "back.out(1.6)" }
    );
  }, [isNew]);

  const handleToggle = () => {
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { scale: 0.98 },
        { scale: 1, duration: 0.25, ease: "back.out(2)" }
      );
    }
    onToggleComplete(task);
  };

  return (
    <Card
      ref={cardRef}
      className={cn(
        "group relative flex h-full flex-col justify-between transition-all duration-200",
        task.completed
          ? "border-white/[0.06] bg-card/60"
          : "border-white/[0.09] bg-card hover:-translate-y-0.5 hover:border-indigo-400/40 hover:shadow-lg hover:shadow-indigo-950/30"
      )}
    >
      <div>
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <Checkbox
                id={`task-check-${task.id}`}
                checked={task.completed}
                onCheckedChange={handleToggle}
                aria-label={`Mark "${task.title}" as ${
                  task.completed ? "incomplete" : "complete"
                }`}
                className="mt-0.5"
              />
              <label
                htmlFor={`task-check-${task.id}`}
                className="min-w-0 cursor-pointer"
              >
                <CardTitle
                  className={cn(
                    "text-base break-words transition-colors",
                    task.completed
                      ? "text-muted-foreground line-through"
                      : "text-foreground"
                  )}
                >
                  {task.title}
                </CardTitle>
              </label>
            </div>

            <div className="flex shrink-0 items-center gap-0.5 opacity-100 transition-opacity sm:opacity-60 sm:group-hover:opacity-100">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="size-8"
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isDeleting}
                onClick={() => onDelete(task.id)}
                aria-label={`Delete "${task.title}"`}
                className="size-8 hover:bg-rose-500/15 hover:text-rose-400"
              >
                {isDeleting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-1 pb-3">
          {task.description ? (
            <CardDescription
              className={cn(
                "line-clamp-3 break-words",
                task.completed && "text-slate-600"
              )}
            >
              {task.description}
            </CardDescription>
          ) : (
            <p className="text-xs italic text-slate-600">No description added</p>
          )}
        </CardContent>
      </div>

      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant={PRIORITY_VARIANT[task.priority]}>
            {task.priority}
          </Badge>
          {task.completed && (
            <Badge variant="success" className="gap-1">
              <CheckCircle2 className="size-3" />
              Done
            </Badge>
          )}
        </div>

        {task.dueDate && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5 text-slate-500" />
            {formatDate(task.dueDate)}
          </span>
        )}
      </CardFooter>
    </Card>
  );
}
