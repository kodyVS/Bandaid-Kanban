"use client";

import { useState } from "react";
import { Status } from "@prisma/client";
import type { TaskRow } from "./ProjectBoard";
import AssigneeInput from "./AssigneeInput";

function toDateInput(iso: string) {
  return iso.slice(0, 10);
}

function todayPlus(days: number) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const STATUS_OPTIONS: {
  value: Status;
  label: string;
  dot: string;
}[] = [
  { value: "TODO", label: "To do", dot: "bg-slate-400" },
  { value: "IN_PROGRESS", label: "In progress", dot: "bg-blue-500" },
  { value: "DONE", label: "Done", dot: "bg-emerald-500" },
];

export default function TaskModal({
  initial,
  onClose,
  onSave,
  onDelete,
}: {
  initial: TaskRow | null;
  onClose: () => void;
  onSave: (values: {
    id?: string;
    title: string;
    description: string;
    assignees: string[];
    status: Status;
    startDate: string;
    endDate: string;
  }) => Promise<void> | void;
  onDelete?: () => Promise<void> | void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [assignees, setAssignees] = useState<string[]>(initial?.assignees ?? []);
  const [status, setStatus] = useState<Status>(initial?.status ?? "TODO");
  const [startDate, setStartDate] = useState(
    initial ? toDateInput(initial.startDate) : todayPlus(0),
  );
  const [endDate, setEndDate] = useState(
    initial ? toDateInput(initial.endDate) : todayPlus(3),
  );
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        title: title.trim(),
        description: description.trim(),
        assignees,
        status,
        startDate,
        endDate,
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-[0_20px_60px_-15px_rgba(0,0,0,0.25),0_0_0_1px_rgba(0,0,0,0.04)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-neutral-900">
              {initial ? "Edit task" : "New task"}
            </h3>
            <p className="mt-0.5 text-[12px] text-neutral-500">
              {initial
                ? "Update the details below."
                : "Add a task to your project."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 px-6 py-5">
          <div>
            <label
              htmlFor="task-title"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
            >
              Title
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              required
              autoFocus
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
            >
              Description
              <span className="ml-1.5 font-normal normal-case tracking-normal text-neutral-400">
                optional
              </span>
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Add notes, links, or context…"
              className="w-full resize-none rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm leading-relaxed text-neutral-900 placeholder:text-neutral-400 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              Assignees
              <span className="ml-1.5 font-normal normal-case tracking-normal text-neutral-400">
                optional
              </span>
            </label>
            <AssigneeInput values={assignees} onChange={setAssignees} />
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              Status
            </label>
            <div className="inline-flex h-9 rounded-lg border border-neutral-200 bg-neutral-50 p-1">
              {STATUS_OPTIONS.map((o) => {
                const active = status === o.value;
                return (
                  <button
                    type="button"
                    key={o.value}
                    onClick={() => setStatus(o.value)}
                    className={
                      "inline-flex items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition " +
                      (active
                        ? "bg-white text-neutral-900 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_0_0_1px_rgba(0,0,0,0.04)]"
                        : "text-neutral-500 hover:text-neutral-800")
                    }
                  >
                    <span className={"h-1.5 w-1.5 rounded-full " + o.dot} />
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-start"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
              >
                Start date
              </label>
              <input
                id="task-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
              />
            </div>
            <div>
              <label
                htmlFor="task-end"
                className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
              >
                End date
              </label>
              <input
                id="task-end"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 border-t border-neutral-100 bg-neutral-50/50 px-6 py-3">
          {onDelete ? (
            <button
              type="button"
              onClick={() => {
                if (confirm("Delete this task?")) onDelete();
              }}
              className="inline-flex h-8 items-center rounded-md px-2.5 text-[12px] font-medium text-red-600 transition hover:bg-red-50"
            >
              Delete task
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center rounded-md border border-neutral-200 bg-white px-3 text-[12px] font-medium text-neutral-700 shadow-[var(--shadow-xs)] transition hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-8 items-center rounded-md bg-neutral-900 px-3 text-[12px] font-medium text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:bg-neutral-700 active:scale-[0.98] disabled:opacity-60"
            >
              {saving ? "Saving…" : initial ? "Save changes" : "Create task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
