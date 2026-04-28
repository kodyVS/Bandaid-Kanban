"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";

export async function createProject(formData: FormData) {
  const name = (formData.get("name") as string | null)?.trim();
  if (!name) return;

  const base = slugify(name);
  let slug = base;
  let n = 1;
  while (await prisma.project.findUnique({ where: { slug } })) {
    n += 1;
    slug = `${base}-${n}`;
  }

  await prisma.project.create({ data: { name, slug } });
  revalidatePath("/");
  redirect(`/p/${slug}`);
}

export async function deleteProject(id: string) {
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
}
