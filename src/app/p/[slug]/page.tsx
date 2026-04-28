import { notFound } from "next/navigation";
import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import Header from "@/components/Header";
import ProjectBoard from "@/components/ProjectBoard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await prisma.project.findUnique({
    where: { slug },
    include: {
      tasks: { orderBy: [{ startDate: "asc" }, { order: "asc" }] },
    },
  });

  if (!project) notFound();

  const tasks = project.tasks.map((t) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    assignees: t.assignees,
    status: t.status,
    startDate: t.startDate.toISOString(),
    endDate: t.endDate.toISOString(),
    order: t.order,
  }));

  const todoCount = tasks.filter((t) => t.status === "TODO").length;
  const inProgressCount = tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const doneCount = tasks.filter((t) => t.status === "DONE").length;

  return (
    <AuthGate>
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">
        {/* Breadcrumb */}
        <nav className="mb-3 flex items-center gap-1.5 text-[12px] text-neutral-500">
          <Link
            href="/"
            className="rounded px-1 py-0.5 transition hover:bg-neutral-100 hover:text-neutral-900"
          >
            Projects
          </Link>
          <svg
            className="h-3 w-3 text-neutral-300"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="font-medium text-neutral-700">{project.name}</span>
        </nav>

        {/* Title row */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3 border-b border-neutral-200 pb-6">
          <div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-neutral-900">
              {project.name}
            </h1>
            <div className="mt-2 flex items-center gap-3 text-[12px] text-neutral-500">
              <span className="font-mono">/p/{project.slug}</span>
              <span className="text-neutral-300">·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                <span className="tabular-nums">{todoCount}</span> to do
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                <span className="tabular-nums">{inProgressCount}</span> in progress
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="tabular-nums">{doneCount}</span> done
              </span>
            </div>
          </div>
        </div>

        <ProjectBoard projectSlug={project.slug} initialTasks={tasks} />
      </main>
    </AuthGate>
  );
}
