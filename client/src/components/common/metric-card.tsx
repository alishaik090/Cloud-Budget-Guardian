import type { LucideIcon } from "lucide-react";

export function MetricCard({ label, value, note, icon: Icon, tone = "green" }: {
  label: string;
  value: string;
  note?: string;
  icon: LucideIcon;
  tone?: "green" | "blue" | "amber" | "violet";
}) {
  const tones = {
    green: "bg-accent/10 text-accent",
    blue: "bg-sky-400/10 text-sky-300",
    amber: "bg-amber-400/10 text-amber-300",
    violet: "bg-violet-400/10 text-violet-300",
  };
  return (
    <article className="rounded-xl border border-slate-800 bg-panel p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <span className={`rounded-lg p-2 ${tones[tone]}`}><Icon size={17} aria-hidden="true" /></span>
      </div>
      <p className="mt-4 text-2xl font-semibold tracking-tight">{value}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </article>
  );
}
