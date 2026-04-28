"use client";

import { useState } from "react";
import { Status } from "@prisma/client";
import type { TaskRow } from "./ProjectBoard";
import { AssigneeStack } from "./Assignee";
import { urgencyOf, URGENCY_PILL, URGENCY_PILL_ICON } from "@/lib/urgency";

const COLUMNS: {
  status: Status;
  label: string;
  dot: string;
  accent: string;
}[] = [
  {
    status: "TODO",
    label: "To do",
    dot: "bg-slate-400",
    accent: "text-slate-600",
  },
  {
    status: "IN_PROGRESS",
    label: "In progress",
    dot: "bg-blue-500",
    accent: "text-blue-600",
  },
  {
    status: "DONE",
    label: "Done",
    dot: "bg-emerald-500",
    accent: "text-emerald-600",
  },
];

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function dayDiff(start: string, end: string) {
  const ms =
    new Date(end).setHours(0, 0, 0, 0) -
    new Date(start).setHours(0, 0, 0, 0);
  return Math.max(1, Math.round(ms / 86_400_000) + 1);
}

export default function KanbanView({
  tasks,
  onStatusChange,
  onEdit,
}: {
  tasks: TaskRow[];
  onStatusChange: (id: string, status: Status) => void;
  onEdit: (task: TaskRow) => void;
}) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Status | null>(null);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        const isOver = dragOverCol === col.status;
        return (
          <div
            key={col.status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(col.status);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => {
              if (dragId) onStatusChange(dragId, col.status);
              setDragId(null);
              setDragOverCol(null);
            }}
            className={
              "flex min-h-[160px] flex-col rounded-xl border bg-neutral-50/60 p-3 transition-all " +
              (isOver
                ? "border-neutral-900/30 bg-blue-50/60 ring-2 ring-blue-500/15"
                : "border-neutral-200")
            }
          >
            {/* Column header */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={"h-2 w-2 rounded-full " + col.dot} />
                <h3 className="text-[12px] font-semibold uppercase tracking-wider text-neutral-700">
                  {col.label}
                </h3>
                <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-neutral-500 shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
                  {colTasks.length}
                </span>
              </div>
            </div>

            {/* Cards */}
            <div className="flex flex-1 flex-col gap-2">
              {colTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-neutral-300 px-4 py-8 text-center text-[12px] text-neutral-400">
                  Drop tasks here
                </div>
              ) : (
                colTasks.map((t) => {
                  const days = dayDiff(t.startDate, t.endDate);
                  const isDragging = dragId === t.id;
                  const urgency = urgencyOf(t.endDate, t.status);
                  return (
                    <button
                      key={t.id}
                      draggable
                      onDragStart={() => setDragId(t.id)}
                      onDragEnd={() => {
                        setDragId(null);
                        setDragOverCol(null);
                      }}
                      onClick={() => onEdit(t)}
                      className={
                        "group cursor-grab rounded-lg border border-neutral-200 bg-white p-3 text-left shadow-[var(--shadow-xs)] transition-all hover:border-neutral-300 hover:shadow-[var(--shadow-sm)] active:cursor-grabbing " +
                        (isDragging ? "opacity-50 ring-2 ring-blue-500/30" : "")
                      }
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[13.5px] font-medium leading-snug text-neutral-900">
                          {t.title}
                        </div>
                        {t.assignees.length > 0 ? (
                          <AssigneeStack names={t.assignees} max={3} />
                        ) : null}
                      </div>
                      {t.description ? (
                        <div className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-neutral-500">
                          {t.description}
                        </div>
                      ) : null}
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span
                          className={
                            "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium " +
                            URGENCY_PILL[urgency]
                          }
                        >
                          <svg
                            className={"h-3 w-3 " + URGENCY_PILL_ICON[urgency]}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                          {fmtDate(t.startDate)} – {fmtDate(t.endDate)}
                        </span>
                        <span className="text-[11px] tabular-nums text-neutral-400">
                          {days}d
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
