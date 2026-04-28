import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import Header from "@/components/Header";
import { prisma } from "@/lib/prisma";
import { createProject } from "./actions/projects";

export const dynamic = "force-dynamic";

function relativeTime(d: Date) {
  const diff = Date.now() - d.getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 30) return `${day}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default async function HomePage() {
  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tasks: { select: { status: true } },
    },
  });

  const stats = projects.map((p) => {
    const todo = p.tasks.filter((t) => t.status === "TODO").length;
    const inProgress = p.tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const done = p.tasks.filter((t) => t.status === "DONE").length;
    return { todo, inProgress, done, total: p.tasks.length };
  });

  return (
    <AuthGate>
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-12">
        {/* Page header */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-neutral-900">
              Projects
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500">
              Each project gets its own kanban board and timeline.
            </p>
          </div>

          {/* Compact create form, sized like a control — not bigger than cards */}
          <form
            action={createProject}
            className="flex h-10 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-1.5 shadow-[var(--shadow-xs)] focus-within:border-neutral-400 focus-within:ring-2 focus-within:ring-neutral-900/5 sm:w-80"
          >
            <input
              name="name"
              placeholder="New project name…"
              required
              className="h-full flex-1 bg-transparent px-2 text-sm text-neutral-900 placeholder:text-neutral-400 outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-7 items-center rounded-md bg-neutral-900 px-3 text-xs font-medium text-white transition hover:bg-neutral-700 active:scale-[0.98]"
            >
              Create
            </button>
          </form>
        </div>

        {/* Section heading */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            All projects
          </h2>
          <span className="text-xs text-neutral-400">
            {projects.length} {projects.length === 1 ? "project" : "projects"}
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100">
              <svg
                className="h-5 w-5 text-neutral-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="4" width="18" height="16" rx="2" />
                <path d="M3 10h18" />
              </svg>
            </div>
            <p className="text-sm font-medium text-neutral-900">No projects yet</p>
            <p className="mt-1 text-sm text-neutral-500">
              Create one above to get started.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => {
              const s = stats[i];
              const pct = s.total === 0 ? 0 : Math.round((s.done / s.total) * 100);
              return (
                <li key={p.id}>
                  <Link
                    href={`/p/${p.slug}`}
                    className="group flex h-full flex-col rounded-xl border border-neutral-200 bg-white p-5 shadow-[var(--shadow-xs)] transition-all duration-150 hover:border-neutral-300 hover:shadow-[var(--shadow-md)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[15px] font-semibold tracking-tight text-neutral-900">
                          {p.name}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[11px] text-neutral-400">
                          /p/{p.slug}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium tabular-nums text-neutral-600">
                        {s.total}
                      </span>
                    </div>

                    {/* Status breakdown */}
                    <div className="mt-4 flex items-center gap-3 text-[11px] text-neutral-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        <span className="tabular-nums">{s.todo}</span>
                        <span className="text-neutral-400">to do</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        <span className="tabular-nums">{s.inProgress}</span>
                        <span className="text-neutral-400">in progress</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        <span className="tabular-nums">{s.done}</span>
                        <span className="text-neutral-400">done</span>
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 text-[11px] text-neutral-500">
                      <span className="tabular-nums">{pct}% complete</span>
                      <span>Updated {relativeTime(p.updatedAt ?? p.createdAt)}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </AuthGate>
  );
}
