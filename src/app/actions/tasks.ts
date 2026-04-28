"use server";

import { revalidatePath } from "next/cache";
import { Status } from "@prisma/client";
import { prisma } from "@/lib/prisma";

function cleanAssignees(input?: string[] | null): string[] {
  if (!input) return [];
  return Array.from(
    new Set(
      input
        .map((a) => a.trim())
        .filter((a) => a.length > 0),
    ),
  );
}

export async function createTask(input: {
  projectSlug: string;
  title: string;
  description?: string;
  assignees?: string[];
  status?: Status;
  startDate: string;
  endDate: string;
}) {
  const project = await prisma.project.findUnique({
    where: { slug: input.projectSlug },
  });
  if (!project) throw new Error("Project not found");

  const last = await prisma.task.findFirst({
    where: { projectId: project.id },
    orderBy: { order: "desc" },
  });

  await prisma.task.create({
    data: {
      projectId: project.id,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      assignees: cleanAssignees(input.assignees),
      status: input.status ?? Status.TODO,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      order: (last?.order ?? -1) + 1,
    },
  });

  revalidatePath(`/p/${input.projectSlug}`);
}

export async function updateTask(input: {
  id: string;
  projectSlug: string;
  title?: string;
  description?: string | null;
  assignees?: string[];
  status?: Status;
  startDate?: string;
  endDate?: string;
}) {
  const data: Record<string, unknown> = {};
  if (input.title !== undefined) data.title = input.title.trim();
  if (input.description !== undefined)
    data.description = input.description?.trim() || null;
  if (input.assignees !== undefined)
    data.assignees = cleanAssignees(input.assignees);
  if (input.status !== undefined) data.status = input.status;
  if (input.startDate !== undefined) data.startDate = new Date(input.startDate);
  if (input.endDate !== undefined) data.endDate = new Date(input.endDate);

  await prisma.task.update({ where: { id: input.id }, data });
  revalidatePath(`/p/${input.projectSlug}`);
}

export async function deleteTask(input: { id: string; projectSlug: string }) {
  await prisma.task.delete({ where: { id: input.id } });
  revalidatePath(`/p/${input.projectSlug}`);
}
