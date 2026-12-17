import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, CalendarDays, Cpu, Database, MapPin, Pencil, Server, Sparkles } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link, useParams } from "react-router-dom";
import { ErrorState } from "../../components/common/feedback-state";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { StatusBadge } from "../../components/common/status-badge";
import { cloudService } from "../../services/cloud.service";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function ResourceDetailsPage() {
  const { id = "" } = useParams();
  const resource = useQuery({ queryKey: ["resource", id], queryFn: () => cloudService.getResource(id) });
  if (resource.isPending) return <LoadingState label="Loading resource details" />;
  if (resource.isError) return <ErrorState message="We couldn't load this resource. It may have been deleted or is not in your workspace." />;

  const item = resource.data;
  const idle = item.status === "Idle";
  const monthlyTrend = item.costHistory.map((point) => ({ ...point, monthLabel: point.month.slice(5) }));

  return (
    <div>
      <Link to="/resources" className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100"><ArrowLeft size={15} /> All resources</Link>
      <PageHeader
        eyebrow={`${item.provider} · ${item.type}`}
        title={item.resourceName}
        description="Resource health, usage history, and estimated costs."
        action={<Link to={`/resources/${id}/edit`} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-200 hover:bg-slate-800"><Pencil size={15} /> Edit resource</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <InfoCard label="Monthly cost" value={currency.format(item.monthlyCost)} icon={Database} />
        <InfoCard label="CPU utilization" value={`${item.cpuUsage}%`} icon={Cpu} />
        <InfoCard label="Memory utilization" value={`${item.memoryUsage}%`} icon={Server} />
        <div className="rounded-xl border border-slate-800 bg-panel p-5"><p className="text-xs text-slate-500">Current status</p><div className="mt-3"><StatusBadge status={item.status} /></div><p className="mt-3 text-xs text-slate-500">Last active {new Date(item.lastActive).toLocaleString()}</p></div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <h2 className="font-semibold">General information</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            <InfoRow icon={MapPin} label="Region" value={item.region} />
            <InfoRow icon={CalendarDays} label="Created" value={new Date(item.createdAt).toLocaleDateString()} />
            <InfoRow icon={Database} label="Provider" value={item.provider} />
            <InfoRow icon={Server} label="Resource type" value={item.type} />
          </dl>
        </section>
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <h2 className="font-semibold">Cost history</h2>
          <p className="mt-1 text-xs text-slate-500">Estimated monthly resource cost</p>
          <div className="mt-4 h-52">
            {monthlyTrend.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={monthlyTrend} margin={{ left: -18, right: 8 }}><CartesianGrid stroke="#243148" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="monthLabel" axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 11 }} /><Tooltip contentStyle={{ background: "#111b2d", border: "1px solid #29364d", borderRadius: 10 }} formatter={(value) => [currency.format(Number(value)), "Cost"]} /><Line type="monotone" dataKey="amount" stroke="#55a8ff" strokeWidth={2.5} dot={{ r: 3, fill: "#55a8ff" }} /></LineChart></ResponsiveContainer> : <p className="py-16 text-center text-sm text-slate-500">No cost history recorded yet.</p>}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <h2 className="font-semibold">Usage history</h2>
          <div className="mt-4 h-52">
            {item.usageHistory.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={item.usageHistory} margin={{ left: -18, right: 8 }}><CartesianGrid stroke="#243148" strokeDasharray="4 4" vertical={false} /><XAxis dataKey="date" tickFormatter={(value: string) => new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })} axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 10 }} /><YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 11 }} /><Tooltip contentStyle={{ background: "#111b2d", border: "1px solid #29364d", borderRadius: 10 }} /><Line type="monotone" dataKey="cpuUsage" name="CPU" stroke="#48d6a5" strokeWidth={2} /><Line type="monotone" dataKey="memoryUsage" name="Memory" stroke="#a78bfa" strokeWidth={2} /></LineChart></ResponsiveContainer> : <p className="py-16 text-center text-sm text-slate-500">No usage history recorded yet.</p>}
          </div>
        </section>
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-center gap-2"><Sparkles size={17} className="text-violet-300" /><h2 className="font-semibold">Optimization and activity</h2></div>
          {idle && <div className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/5 p-4"><p className="text-sm font-medium text-amber-200">Idle resource opportunity</p><p className="mt-1 text-xs leading-5 text-slate-400">This resource meets the idle usage criteria. Stopping or scheduling it could save approximately <b className="text-slate-200">{currency.format(item.monthlyCost)}</b> per month.</p></div>}
          <div className="mt-4 space-y-3">
            {item.activity.length ? item.activity.slice().sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()).map((activity, index) => <div key={`${activity.occurredAt}-${index}`} className="flex justify-between gap-3 border-b border-slate-800 pb-3 last:border-0"><p className="text-sm text-slate-300">{activity.description}</p><time className="shrink-0 text-xs text-slate-500">{new Date(activity.occurredAt).toLocaleDateString()}</time></div>) : <p className="py-4 text-sm text-slate-500">No activity recorded yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

function InfoCard({ label, value, icon: Icon }: { label: string; value: string; icon: typeof Database }) {
  return <div className="rounded-xl border border-slate-800 bg-panel p-5"><div className="flex items-center justify-between"><p className="text-xs text-slate-500">{label}</p><Icon size={16} className="text-sky-300" /></div><p className="mt-3 text-xl font-semibold">{value}</p></div>;
}

function InfoRow({ icon: Icon, label, value }: { icon: typeof Database; label: string; value: string }) {
  return <div className="flex items-start gap-3"><span className="rounded-lg bg-slate-800 p-2 text-slate-400"><Icon size={15} /></span><div><dt className="text-xs text-slate-500">{label}</dt><dd className="mt-1 text-sm text-slate-200">{value}</dd></div></div>;
}
