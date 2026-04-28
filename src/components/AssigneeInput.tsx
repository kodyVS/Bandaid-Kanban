"use client";

import { useState } from "react";
import { AssigneeAvatar } from "./Assignee";

export default function AssigneeInput({
  values,
  onChange,
}: {
  values: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function commit(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (values.some((v) => v.toLowerCase() === trimmed.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, trimmed]);
    setDraft("");
  }

  function removeAt(i: number) {
    onChange(values.filter((_, idx) => idx !== i));
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit(draft);
    } else if (e.key === "Backspace" && draft === "" && values.length > 0) {
      removeAt(values.length - 1);
    }
  }

  return (
    <div className="flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm transition focus-within:border-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900/10">
      {values.map((name, i) => (
        <span
          key={`${name}-${i}`}
          className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 py-0.5 pl-1 pr-1.5 text-[12px] font-medium text-neutral-800"
        >
          <AssigneeAvatar name={name} size="xs" />
          <span className="leading-none">{name}</span>
          <button
            type="button"
            onClick={() => removeAt(i)}
            aria-label={`Remove ${name}`}
            className="flex h-3.5 w-3.5 items-center justify-center rounded-sm text-neutral-400 transition hover:bg-neutral-200 hover:text-neutral-700"
          >
            <svg
              className="h-2.5 w-2.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </span>
      ))}
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => commit(draft)}
        placeholder={
          values.length === 0 ? "Add people (press Enter)" : "Add another…"
        }
        className="min-w-[100px] flex-1 bg-transparent px-1 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none"
      />
    </div>
  );
}
