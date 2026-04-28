"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Status } from "@prisma/client";
import {
  createTask,
  deleteTask,
  updateTask,
} from "@/app/actions/tasks";
import { getCurrentUser } from "@/lib/auth";
import KanbanView from "./KanbanView";
import TimelineView from "./TimelineView";
import TaskModal from "./TaskModal";

export type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  assignees: string[];
  status: Status;
  startDate: string;
  endDate: string;
  order: number;
};

type Tab = "kanban" | "timeline";

export default function ProjectBoard({
  projectSlug,
  initialTasks,
}: {
  projectSlug: string;
  initialTasks: TaskRow[];
}) {
  const [tasks, setTasks] = useState<TaskRow[]>(initialTasks);
  const [tab, setTab] = useState<Tab>("kanban");
  const [editing, setEditing] = useState<TaskRow | "new" | null>(null);
  const [currentUser, setCurrentUserState] = useState<string | null>(null);
  const [onlyMine, setOnlyMine] = useState(false);
  const [, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  useEffect(() => {
    setCurrentUserState(getCurrentUser());
  }, []);

  const sortedTasks = useMemo(() => {
    const base = [...tasks].sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
    );
    if (!onlyMine || !currentUser) return base;
    return base.filter((t) =>
      t.assignees.some(
        (a) => a.toLowerCase() === currentUser.toLowerCase(),
      ),
    );
  }, [tasks, onlyMine, currentUser]);

  const myTaskCount = useMemo(() => {
    if (!currentUser) return 0;
    return tasks.filter((t) =>
      t.assignees.some(
        (a) => a.toLowerCase() === currentUser.toLowerCase(),
      ),
    ).length;
  }, [tasks, currentUser]);

  function applyLocal(updater: (prev: TaskRow[]) => TaskRow[]) {
    setTasks((prev) => updater(prev));
  }

  function persistUpdate(input: {
    id: string;
    title?: string;
    description?: string | null;
    assignees?: string[];
    status?: Status;
    startDate?: string;
    endDate?: string;
  }) {
    startTransition(async () => {
      await updateTask({ projectSlug, ...input });
    });
  }

  function handleStatusChange(id: string, status: Status) {
    applyLocal((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t)),
    );
    persistUpdate({ id, status });
  }

  function handleDateChange(
    id: string,
    startDate: string,
    endDate: string,
  ) {
    applyLocal((prev) =>
      prev.map((t) => (t.id === id ? { ...t, startDate, endDate } : t)),
    );
    persistUpdate({ id, startDate, endDate });
  }

  async function handleSave(values: {
    id?: string;
    title: string;
    description: string;
    assignees: string[];
    status: Status;
    startDate: string;
    endDate: string;
  }) {
    if (values.id) {
      applyLocal((prev) =>
        prev.map((t) =>
          t.id === values.id
            ? {
                ...t,
                title: values.title,
                description: values.description || null,
                assignees: values.assignees,
                status: values.status,
                startDate: new Date(values.startDate).toISOString(),
                endDate: new Date(values.endDate).toISOString(),
              }
            : t,
        ),
      );
      await updateTask({
        projectSlug,
        id: values.id,
        title: values.title,
        description: values.description,
        assignees: values.assignees,
        status: values.status,
        startDate: values.startDate,
        endDate: values.endDate,
      });
    } else {
      await createTask({
        projectSlug,
        title: values.title,
        description: values.description,
        assignees: values.assignees,
        status: values.status,
        startDate: values.startDate,
        endDate: values.endDate,
      });
      router.refresh();
    }
    setEditing(null);
  }

  async function handleDelete(id: string) {
    applyLocal((prev) => prev.filter((t) => t.id !== id));
    await deleteTask({ projectSlug, id });
    router.refresh();
    setEditing(null);
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="View"
          className="inline-flex h-9 items-center rounded-lg border border-neutral-200 bg-white p-1 shadow-[var(--shadow-xs)]"
        >
          {(["kanban", "timeline"] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={
                "inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-[13px] font-medium transition-all " +
                (tab === t
                  ? "bg-neutral-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.06)]"
                  : "text-neutral-600 hover:text-neutral-900")
              }
            >
              {t === "kanban" ? (
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="3" width="6" height="18" rx="1" />
                  <rect x="10" y="3" width="6" height="12" rx="1" />
                  <rect x="17" y="3" width="4" height="8" rx="1" />
                </svg>
              ) : (
                <svg
                  className="h-3.5 w-3.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="6" x2="14" y2="6" />
                  <line x1="8" y1="12" x2="20" y2="12" />
                  <line x1="5" y1="18" x2="16" y2="18" />
                </svg>
              )}
              {t === "kanban" ? "Kanban" : "Timeline"}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {currentUser ? (
            <button
              type="button"
              onClick={() => setOnlyMine((v) => !v)}
              aria-pressed={onlyMine}
              className={
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition " +
                (onlyMine
                  ? "border-neutral-900 bg-neutral-900 text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.06)]"
                  : "border-neutral-200 bg-white text-neutral-700 shadow-[var(--shadow-xs)] hover:border-neutral-300 hover:text-neutral-900")
              }
            >
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              My tasks
              <span
                className={
                  "ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums " +
                  (onlyMine
                    ? "bg-white/15 text-white"
                    : "bg-neutral-100 text-neutral-600")
                }
              >
                {myTaskCount}
              </span>
            </button>
          ) : null}
          <button
            onClick={() => setEditing("new")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-900 px-3.5 text-[13px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:bg-neutral-700 active:scale-[0.98]"
          >
          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          New task
        </button>
        </div>
      </div>

      {tab === "kanban" ? (
        <KanbanView
          tasks={sortedTasks}
          onStatusChange={handleStatusChange}
          onEdit={(t) => setEditing(t)}
        />
      ) : (
        <TimelineView
          tasks={sortedTasks}
          onDateChange={handleDateChange}
          onEdit={(t) => setEditing(t)}
        />
      )}

      {editing ? (
        <TaskModal
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          onDelete={editing !== "new" ? () => handleDelete(editing.id) : undefined}
        />
      ) : null}
    </div>
  );
}
