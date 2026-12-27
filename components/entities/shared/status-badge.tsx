export function StatusBadge({ value }: { value: string }) {
  const normalized = value.trim().toLowerCase();
  const color =
    normalized === "active" || normalized === "available"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "maintenance" || normalized === "pending"
        ? "bg-amber-50 text-amber-700"
        : "bg-slate-100 text-slate-600";

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${color}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {value || "Unknown"}
    </span>
  );
}
