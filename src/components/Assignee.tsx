function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Stable color from name so the same person always gets the same swatch.
const SWATCHES = [
  "bg-rose-100 text-rose-700",
  "bg-amber-100 text-amber-700",
  "bg-emerald-100 text-emerald-700",
  "bg-sky-100 text-sky-700",
  "bg-indigo-100 text-indigo-700",
  "bg-fuchsia-100 text-fuchsia-700",
  "bg-teal-100 text-teal-700",
  "bg-orange-100 text-orange-700",
];

function swatch(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return SWATCHES[h % SWATCHES.length];
}

export function AssigneeAvatar({
  name,
  size = "sm",
}: {
  name: string;
  size?: "xs" | "sm";
}) {
  const dim =
    size === "xs"
      ? "h-4 w-4 text-[8.5px]"
      : "h-5 w-5 text-[9.5px]";
  return (
    <span
      title={name}
      className={
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight " +
        dim +
        " " +
        swatch(name)
      }
    >
      {initials(name)}
    </span>
  );
}

export function AssigneePill({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700">
      <AssigneeAvatar name={name} size="xs" />
      <span className="truncate max-w-[120px]">{name}</span>
    </span>
  );
}

export function AssigneeStack({
  names,
  size = "sm",
  max = 3,
}: {
  names: string[];
  size?: "xs" | "sm";
  max?: number;
}) {
  if (names.length === 0) return null;
  const visible = names.slice(0, max);
  const overflow = names.length - visible.length;
  const ringDim = size === "xs" ? "ring-2" : "ring-2";
  const overflowDim =
    size === "xs"
      ? "h-4 min-w-4 px-1 text-[8.5px]"
      : "h-5 min-w-5 px-1 text-[9.5px]";
  return (
    <div className="flex items-center -space-x-1.5">
      {visible.map((n, i) => (
        <div
          key={`${n}-${i}`}
          className={"relative " + ringDim + " ring-white rounded-full"}
          style={{ zIndex: visible.length - i }}
        >
          <AssigneeAvatar name={n} size={size} />
        </div>
      ))}
      {overflow > 0 ? (
        <div
          className={
            "relative inline-flex items-center justify-center rounded-full bg-neutral-200 font-semibold text-neutral-600 ring-2 ring-white " +
            overflowDim
          }
          title={names.slice(max).join(", ")}
        >
          +{overflow}
        </div>
      ) : null}
    </div>
  );
}
