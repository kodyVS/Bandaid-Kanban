import type { Status } from "@prisma/client";

export type Urgency = "overdue" | "soon" | "week" | "ok";

const DAY_MS = 86_400_000;

export function urgencyOf(endDate: string, status: Status): Urgency {
  if (status === "DONE") return "ok";
  const end = new Date(endDate);
  end.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((end.getTime() - today.getTime()) / DAY_MS);
  if (diffDays < 0) return "overdue";
  if (diffDays < 3) return "soon";
  if (diffDays < 7) return "week";
  return "ok";
}

export const URGENCY_PILL: Record<Urgency, string> = {
  overdue: "bg-red-100 text-red-700",
  soon: "bg-orange-100 text-orange-700",
  week: "bg-amber-100 text-amber-700",
  ok: "bg-neutral-100 text-neutral-600",
};

export const URGENCY_PILL_ICON: Record<Urgency, string> = {
  overdue: "text-red-500",
  soon: "text-orange-500",
  week: "text-amber-500",
  ok: "text-neutral-400",
};

// For timeline bars — outer ring color layered over the status color.
export const URGENCY_BAR_RING: Record<Urgency, string> = {
  overdue: "ring-2 ring-red-500/80 ring-offset-1 ring-offset-white",
  soon: "ring-2 ring-orange-500/80 ring-offset-1 ring-offset-white",
  week: "ring-2 ring-amber-400/80 ring-offset-1 ring-offset-white",
  ok: "",
};

export const URGENCY_LABEL: Record<Urgency, string> = {
  overdue: "Overdue",
  soon: "Due soon",
  week: "Due this week",
  ok: "",
};
