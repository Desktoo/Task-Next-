import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/db";
import { tasksTable } from "@/db/schema";
import { serializeTask } from "@/lib/api-response";
import { TaskHomeBoard } from "@/components/tasks/TaskHomeBoard";

export const metadata: Metadata = {
  title: "Home",
  description: "View, add, and complete your TaskNext task cards.",
};

async function HomeLoader() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.userId, user.id))
    .orderBy(asc(tasksTable.completed), desc(tasksTable.createdAt));

  return <TaskHomeBoard user={user} initialTasks={tasks.map(serializeTask)} />;
}

function HomeSkeleton() {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div className="h-9 w-48 animate-pulse rounded-xl bg-white/[0.06]" />
        <div className="h-9 w-28 animate-pulse rounded-xl bg-white/[0.06]" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="h-24 animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="h-24 animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="h-24 animate-pulse rounded-xl bg-white/[0.05]" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-44 animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="h-44 animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="h-44 animate-pulse rounded-xl bg-white/[0.05]" />
      </div>
    </div>
  );
}

export default function HomeTasksPage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeLoader />
    </Suspense>
  );
}
