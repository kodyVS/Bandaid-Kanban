"use client";

import { useState } from "react";
import { checkCredentials, setCurrentUser, USER_NAMES } from "@/lib/auth";
import { AssigneeAvatar } from "./Assignee";

export default function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const matched = checkCredentials(user, pass);
    if (matched) {
      setCurrentUser(matched);
      onSuccess();
    } else {
      setErr("Invalid username or password");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[var(--background)] p-6">
      {/* Subtle decorative grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.05)_1px,transparent_0)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]"
      />

      <form
        onSubmit={submit}
        className="relative w-full max-w-[380px] rounded-2xl border border-neutral-200 bg-white p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_30px_-6px_rgba(0,0,0,0.08)]"
      >
        <div className="mb-7 flex flex-col items-start gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] bg-gradient-to-br from-neutral-900 to-neutral-700 text-[14px] font-bold text-white shadow-[0_1px_2px_rgba(0,0,0,0.15),inset_0_1px_0_rgba(255,255,255,0.08)]">
            B
          </span>
          <div>
            <h1 className="text-[20px] font-semibold leading-tight tracking-tight text-neutral-900">
              Welcome back
            </h1>
            <p className="mt-1 text-[13px] text-neutral-500">
              Sign in to continue to Bandaid Kanban.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
              Sign in as
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {USER_NAMES.map((name) => {
                const active = user === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setUser(name)}
                    className={
                      "flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 transition " +
                      (active
                        ? "border-neutral-900 bg-neutral-50 ring-2 ring-neutral-900/10"
                        : "border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50")
                    }
                  >
                    <AssigneeAvatar name={name} size="sm" />
                    <span className="text-[12px] font-medium text-neutral-700">
                      {name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <input type="hidden" autoComplete="username" value={user} readOnly />

          <div>
            <label
              htmlFor="login-pass"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-neutral-600"
            >
              Password
            </label>
            <input
              id="login-pass"
              type="password"
              autoComplete="current-password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10"
            />
          </div>

          {err ? (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
              <svg
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {err}
            </div>
          ) : null}

          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-neutral-900 px-3 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition hover:bg-neutral-700 active:scale-[0.99]"
          >
            Sign in
          </button>
        </div>

        <p className="mt-6 text-center text-[11px] text-neutral-400">
          Bandaid Kanban
        </p>
      </form>
    </div>
  );
}
