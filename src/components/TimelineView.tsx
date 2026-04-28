"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { TaskRow } from "./ProjectBoard";
import { AssigneeStack } from "./Assignee";
import { urgencyOf, URGENCY_BAR_RING } from "@/lib/urgency";

const DAY_MS = 86_400_000;
const DAY_PX = 36;

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function fmtMonthDay(d: Date) {
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function statusColor(status: TaskRow["status"]) {
  // Refined, brand-coherent colors. Slightly muted, with a subtle inner
  // highlight for depth so they don't look like flat candy bars.
  switch (status) {
    case "TODO":
      return "bg-slate-400/90 hover:bg-slate-500 ring-1 ring-inset ring-white/15";
    case "IN_PROGRESS":
      return "bg-blue-500/95 hover:bg-blue-600 ring-1 ring-inset ring-white/15";
    case "DONE":
      return "bg-emerald-500/90 hover:bg-emerald-600 ring-1 ring-inset ring-white/15";
  }
}

type DragState = {
  taskId: string;
  mode: "move" | "resize-left" | "resize-right";
  startX: number;
  origStart: number;
  origEnd: number;
  moved: boolean;
};

export default function TimelineView({
  tasks,
  onDateChange,
  onEdit,
}: {
  tasks: TaskRow[];
  onDateChange: (id: string, startDate: string, endDate: string) => void;
  onEdit: (task: TaskRow) => void;
}) {
  const { rangeStart, totalDays } = useMemo(() => {
    if (tasks.length === 0) {
      const today = startOfDay(new Date());
      return {
        rangeStart: addDays(today, -3),
        totalDays: 30,
      };
    }
    const minStart = Math.min(
      ...tasks.map((t) => new Date(t.startDate).getTime()),
    );
    const maxEnd = Math.max(
      ...tasks.map((t) => new Date(t.endDate).getTime()),
    );
    const start = addDays(startOfDay(new Date(minStart)), -3);
    const end = addDays(startOfDay(new Date(maxEnd)), 7);
    const days = Math.max(
      30,
      Math.ceil((end.getTime() - start.getTime()) / DAY_MS),
    );
    return { rangeStart: start, totalDays: days };
  }, [tasks]);

  const [draftPos, setDraftPos] = useState<
    Record<string, { startDate: string; endDate: string }>
  >({});
  const draftPosRef = useRef<
    Record<string, { startDate: string; endDate: string }>
  >({});
  const dragRef = useRef<DragState | null>(null);
  const justDraggedRef = useRef(false);

  function effectiveStart(t: TaskRow) {
    return draftPos[t.id]?.startDate ?? t.startDate;
  }
  function effectiveEnd(t: TaskRow) {
    return draftPos[t.id]?.endDate ?? t.endDate;
  }

  function dayOffset(iso: string) {
    return Math.round(
      (startOfDay(new Date(iso)).getTime() - rangeStart.getTime()) / DAY_MS,
    );
  }

  function startDrag(
    e: React.MouseEvent,
    task: TaskRow,
    mode: DragState["mode"],
  ) {
    e.preventDefault();
    e.stopPropagation();
    dragRef.current = {
      taskId: task.id,
      mode,
      startX: e.clientX,
      origStart: new Date(effectiveStart(task)).getTime(),
      origEnd: new Date(effectiveEnd(task)).getTime(),
      moved: false,
    };
  }

  useEffect(() => {
    function onMove(e: MouseEvent) {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 3) d.moved = true;
      const dDays = Math.round(dx / DAY_PX);
      let newStart = d.origStart;
      let newEnd = d.origEnd;
      if (d.mode === "move") {
        newStart = d.origStart + dDays * DAY_MS;
        newEnd = d.origEnd + dDays * DAY_MS;
      } else if (d.mode === "resize-left") {
        newStart = Math.min(d.origStart + dDays * DAY_MS, d.origEnd - DAY_MS);
      } else if (d.mode === "resize-right") {
        newEnd = Math.max(d.origEnd + dDays * DAY_MS, d.origStart + DAY_MS);
      }
      const next = {
        ...draftPosRef.current,
        [d.taskId]: {
          startDate: new Date(newStart).toISOString(),
          endDate: new Date(newEnd).toISOString(),
        },
      };
      draftPosRef.current = next;
      setDraftPos(next);
    }

    function onUp() {
      const d = dragRef.current;
      if (!d) return;
      justDraggedRef.current = d.moved;
      const draft = draftPosRef.current[d.taskId];
      const { [d.taskId]: _omit, ...rest } = draftPosRef.current;
      draftPosRef.current = rest;
      setDraftPos(rest);
      dragRef.current = null;
      if (draft) {
        onDateChange(d.taskId, draft.startDate, draft.endDate);
      }
      // Clear the just-dragged flag after the click event has fired.
      setTimeout(() => {
        justDraggedRef.current = false;
      }, 0);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [onDateChange]);

  const days = Array.from({ length: totalDays }, (_, i) =>
    addDays(rangeStart, i),
  );
  const labelGutter = 220;
  const gridWidth = totalDays * DAY_PX;

  const todayIdx = Math.round(
    (startOfDay(new Date()).getTime() - rangeStart.getTime()) / DAY_MS,
  );

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-white shadow-[var(--shadow-xs)]">
      <div style={{ minWidth: labelGutter + gridWidth }}>
        {/* Header */}
        <div className="flex border-b border-neutral-200 bg-neutral-50/70">
          <div
            style={{ width: labelGutter }}
            className="shrink-0 border-r border-neutral-200 px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500"
          >
            Task
          </div>
          <div className="relative flex" style={{ width: gridWidth }}>
            {days.map((d, i) => {
              const isMonthStart = d.getDate() === 1 || i === 0;
              const isWeekend = d.getDay() === 0 || d.getDay() === 6;
              const isToday = i === todayIdx;
              return (
                <div
                  key={i}
                  style={{ width: DAY_PX }}
                  className={
                    "relative shrink-0 border-l border-neutral-200/70 px-1 py-2 text-center text-[10px] " +
                    (isWeekend ? "bg-neutral-100/60 " : "") +
                    (isMonthStart
                      ? "font-semibold text-neutral-700"
                      : "text-neutral-500")
                  }
                >
                  {isMonthStart ? (
                    <div className="text-[10px] font-semibold uppercase tracking-wide text-neutral-600">
                      {d.toLocaleDateString(undefined, { month: "short" })}
                    </div>
                  ) : null}
                  <div
                    className={
                      "tabular-nums " +
                      (isToday
                        ? "inline-flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-semibold text-white"
                        : "")
                    }
                  >
                    {d.getDate()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Rows */}
        {tasks.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-neutral-500">
            No tasks yet. Click &ldquo;New task&rdquo; to add one.
          </div>
        ) : (
          tasks.map((t) => {
            const startIdx = dayOffset(effectiveStart(t));
            const endIdx = dayOffset(effectiveEnd(t));
            const left = startIdx * DAY_PX;
            const width = Math.max(DAY_PX, (endIdx - startIdx + 1) * DAY_PX);
            const startD = new Date(effectiveStart(t));
            const endD = new Date(effectiveEnd(t));
            const statusDot =
              t.status === "TODO"
                ? "bg-slate-400"
                : t.status === "IN_PROGRESS"
                  ? "bg-blue-500"
                  : "bg-emerald-500";
            // Use the task's actual end date (not draft) for urgency so
            // dragging doesn't flicker the urgency color mid-drag.
            const urgency = urgencyOf(t.endDate, t.status);
            const urgencyDateText =
              urgency === "overdue"
                ? "text-red-600 font-medium"
                : urgency === "soon"
                  ? "text-orange-600 font-medium"
                  : urgency === "week"
                    ? "text-amber-600 font-medium"
                    : "text-neutral-500";
            return (
              <div
                key={t.id}
                className="group/row flex border-b border-neutral-100 last:border-b-0 hover:bg-neutral-50/40"
              >
                <button
                  onClick={() => onEdit(t)}
                  style={{ width: labelGutter }}
                  className="shrink-0 border-r border-neutral-200 px-4 py-3 text-left text-sm transition hover:bg-neutral-50"
                >
                  <div className="flex items-center gap-2">
                    <span className={"h-1.5 w-1.5 shrink-0 rounded-full " + statusDot} />
                    <div className="truncate font-medium text-neutral-900">
                      {t.title}
                    </div>
                  </div>
                  <div className="mt-1 flex items-center gap-2 pl-3.5">
                    {t.assignees.length > 0 ? (
                      <AssigneeStack names={t.assignees} size="xs" max={3} />
                    ) : null}
                    <span
                      className={
                        "truncate text-[11px] tabular-nums " + urgencyDateText
                      }
                    >
                      {fmtMonthDay(startD)} – {fmtMonthDay(endD)}
                    </span>
                  </div>
                </button>
                <div
                  className="relative h-14"
                  style={{ width: gridWidth }}
                >
                  {/* Day grid lines */}
                  {days.map((d, i) => (
                    <div
                      key={i}
                      style={{ left: i * DAY_PX, width: DAY_PX }}
                      className={
                        "absolute top-0 bottom-0 border-l border-neutral-100 " +
                        (d.getDay() === 0 || d.getDay() === 6
                          ? "bg-neutral-50/60"
                          : "")
                      }
                    />
                  ))}

                  {/* Today marker */}
                  {todayIdx >= 0 && todayIdx < totalDays ? (
                    <div
                      aria-hidden
                      style={{ left: todayIdx * DAY_PX + DAY_PX / 2 }}
                      className="pointer-events-none absolute top-0 bottom-0 w-px bg-blue-500/40"
                    />
                  ) : null}

                  {/* Bar */}
                  <div
                    onMouseDown={(e) => startDrag(e, t, "move")}
                    onClick={() => {
                      if (!justDraggedRef.current) onEdit(t);
                    }}
                    style={{ left, width }}
                    className={
                      "absolute top-1/2 flex h-7 -translate-y-1/2 cursor-grab items-center rounded-md text-[12px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.1)] transition-colors active:cursor-grabbing " +
                      statusColor(t.status) +
                      " " +
                      URGENCY_BAR_RING[urgency]
                    }
                  >
                    <div
                      onMouseDown={(e) => startDrag(e, t, "resize-left")}
                      className="h-full w-2 shrink-0 cursor-ew-resize rounded-l-md bg-black/15 hover:bg-black/30"
                    />
                    <div className="flex-1 truncate px-2 select-none">
                      {t.title}
                    </div>
                    <div
                      onMouseDown={(e) => startDrag(e, t, "resize-right")}
                      className="h-full w-2 shrink-0 cursor-ew-resize rounded-r-md bg-black/15 hover:bg-black/30"
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
