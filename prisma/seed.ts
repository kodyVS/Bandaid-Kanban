import { PrismaClient, Status } from "@prisma/client";

const prisma = new PrismaClient();

function dayOffset(start: Date, days: number) {
  const d = new Date(start);
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function main() {
  const slug = "bandaid";
  const existing = await prisma.project.findUnique({ where: { slug } });
  if (existing) {
    console.log(`Project "${slug}" already exists; skipping seed.`);
    return;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const project = await prisma.project.create({
    data: { slug, name: "Bandaid" },
  });

  const tasks: {
    title: string;
    status: Status;
    start: number;
    end: number;
  }[] = [
    { title: "Apply for patent", status: "TODO", start: 0, end: 21 },
    { title: "Build prototype", status: "IN_PROGRESS", start: 0, end: 14 },
    { title: "Film prototype", status: "TODO", start: 14, end: 17 },
    { title: "Edit Video", status: "TODO", start: 17, end: 24 },
    { title: "Create image graphics from models", status: "TODO", start: 7, end: 21 },
    { title: "Discuss website event tracking", status: "TODO", start: 3, end: 10 },
  ];

  for (let i = 0; i < tasks.length; i++) {
    const t = tasks[i];
    await prisma.task.create({
      data: {
        projectId: project.id,
        title: t.title,
        status: t.status,
        startDate: dayOffset(today, t.start),
        endDate: dayOffset(today, t.end),
        order: i,
      },
    });
  }

  console.log(`Seeded "${project.name}" with ${tasks.length} tasks.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
