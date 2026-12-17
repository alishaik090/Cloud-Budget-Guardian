export function StatusBadge({ status }: { status: string }) {
  const tone = status === "Active" || status === "Resolved" || status === "Applied"
    ? "bg-accent/10 text-accent"
    : status === "Critical" || status === "Idle" || status === "High"
      ? "bg-rose-400/10 text-rose-300"
      : status === "Warning" || status === "Medium"
        ? "bg-amber-400/10 text-amber-300"
        : "bg-slate-700/60 text-slate-300";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-medium ${tone}`}>{status}</span>;
}
