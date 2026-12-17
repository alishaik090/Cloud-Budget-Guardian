import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Cloud,
  Coins,
  Cpu,
  Layers3,
  PiggyBank,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ErrorState } from "../../components/common/feedback-state";
import { MetricCard } from "../../components/common/metric-card";
import { PageHeader } from "../../components/common/page-header";
import { LoadingState } from "../../components/common/loading-state";
import { StatusBadge } from "../../components/common/status-badge";
import { cloudService } from "../../services/cloud.service";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const COLORS = ["#48d6a5", "#55a8ff", "#ffba62", "#a78bfa", "#f472b6", "#67e8f9"];

export default function DashboardPage() {
  const dashboard = useQuery({ queryKey: ["dashboard"], queryFn: cloudService.getDashboard });
  if (dashboard.isPending) return <LoadingState label="Loading your cloud overview" />;
  if (dashboard.isError) return <ErrorState message="We couldn't load the dashboard. Check the API connection and try again." onRetry={() => void dashboard.refetch()} />;

  const { summary, charts, budget, recentAlerts, recentActivity, recommendations } = dashboard.data;
  const trend = charts.monthlyTrend.map((point) => ({
    ...point,
    label: new Intl.DateTimeFormat("en", { month: "short" }).format(new Date(`${point.month}-01T00:00:00Z`)),
  }));
  const budgetPercent = budget ? Math.min(100, budget.percentUsed) : 0;
  const maxProviderCost = Math.max(0, ...charts.costByProvider.map((item) => item.amount));

  return (
    <div>
      <PageHeader
        eyebrow="Cloud cost operations"
        title="Cloud overview"
        description="A clear picture of spend, infrastructure health, and savings opportunities."
        action={<span className="rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-1.5 text-xs text-accent"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent" /> Systems healthy</span>}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Monthly estimated cost" value={currency.format(summary.monthlyEstimatedCost)} note="Across all connected resources" icon={Coins} tone="green" />
        <MetricCard label="Total resources" value={summary.totalResources.toLocaleString()} note={`${summary.activeResources} active in your workspace`} icon={Layers3} tone="blue" />
        <MetricCard label="Idle resources" value={summary.idleResources.toLocaleString()} note="Review to avoid unnecessary spend" icon={AlertTriangle} tone="amber" />
        <MetricCard label="Budget usage" value={`${summary.budgetUsagePercent.toFixed(0)}%`} note={budget ? `${currency.format(budget.remainingBudget)} remaining` : "No budget set for this month"} icon={PiggyBank} tone="violet" />
        <MetricCard label="Potential monthly savings" value={currency.format(summary.potentialSavings)} note="Estimated from idle resources" icon={ArrowDownRight} tone="green" />
        <MetricCard label="Active resources" value={summary.activeResources.toLocaleString()} note={`${summary.totalResources ? Math.round((summary.activeResources / summary.totalResources) * 100) : 0}% of tracked resources`} icon={Server} tone="blue" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-start justify-between gap-3">
            <div><h2 className="font-semibold">Monthly cost trend</h2><p className="mt-1 text-xs text-slate-500">Estimated spend across the last six months</p></div>
            <span className="rounded-lg bg-accent/10 p-2 text-accent"><Activity size={17} /></span>
          </div>
          <div className="mt-5 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#48d6a5" stopOpacity={0.25} /><stop offset="95%" stopColor="#48d6a5" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#243148" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#8290a8", fontSize: 11 }} tickFormatter={(value: number) => `$${value}`} />
                <Tooltip contentStyle={{ background: "#111b2d", border: "1px solid #29364d", borderRadius: 10, color: "#e2e8f0" }} formatter={(value) => [currency.format(Number(value)), "Estimated cost"]} />
                <Area type="monotone" dataKey="amount" stroke="#48d6a5" strokeWidth={2.5} fill="url(#spendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-start justify-between">
            <div><h2 className="font-semibold">Budget overview</h2><p className="mt-1 text-xs text-slate-500">Current month utilization</p></div>
            <span className="rounded-lg bg-violet-400/10 p-2 text-violet-300"><ShieldCheck size={17} /></span>
          </div>
          {budget ? (
            <div className="mt-8">
              <div className="flex items-end justify-between"><p className="text-3xl font-semibold">{budget.percentUsed.toFixed(0)}<span className="text-base text-slate-400">%</span></p><p className="text-xs text-slate-500">{currency.format(budget.currentSpend)} of {currency.format(budget.budgetLimit)}</p></div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${budget.percentUsed >= 100 ? "bg-rose-400" : budget.percentUsed >= 80 ? "bg-amber-400" : "bg-accent"}`} style={{ width: `${budgetPercent}%` }} /></div>
              <div className="mt-4 flex justify-between text-xs text-slate-500"><span>{currency.format(budget.remainingBudget)} remaining</span><span>{budget.month}</span></div>
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-slate-700 p-5 text-center">
              <PiggyBank className="mx-auto text-slate-500" size={22} />
              <p className="mt-2 text-sm text-slate-300">No monthly budget yet</p>
              <p className="mt-1 text-xs text-slate-500">Create a budget to track utilization and alerts.</p>
            </div>
          )}
          <div className="mt-6 border-t border-slate-800 pt-4">
            <p className="mb-3 text-xs font-medium text-slate-400">Cost by provider</p>
            {charts.costByProvider.length ? (
              <div className="space-y-2.5">
                {charts.costByProvider.map((provider, index) => (
                  <div key={provider.name}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 text-slate-400"><span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />{provider.name}</span>
                      <span className="font-medium text-slate-200">{currency.format(provider.amount)}</span>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full" style={{ width: `${maxProviderCost ? Math.min(100, (provider.amount / maxProviderCost) * 100) : 0}%`, backgroundColor: COLORS[index % COLORS.length] }} />
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-500">Provider cost data will appear as resources are added.</p>}
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-center gap-2"><Cloud size={17} className="text-sky-300" /><h2 className="font-semibold">Resource distribution</h2></div>
          {charts.resourceTypeDistribution.length ? (
            <div className="mt-4 flex items-center gap-3">
              <div className="h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart><Pie data={charts.resourceTypeDistribution} dataKey="count" nameKey="name" innerRadius={48} outerRadius={72} paddingAngle={3}>{charts.resourceTypeDistribution.map((item, index) => <Cell key={item.name} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ background: "#111b2d", border: "1px solid #29364d", borderRadius: 10 }} /></PieChart>
                </ResponsiveContainer>
              </div>
              <div className="min-w-0 space-y-2">
                {charts.resourceTypeDistribution.slice(0, 5).map((item, index) => <p key={item.name} className="flex items-center gap-2 text-xs text-slate-400"><span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} /><span className="truncate">{item.name}</span><b className="ml-auto text-slate-200">{item.count}</b></p>)}
              </div>
            </div>
          ) : <p className="py-12 text-center text-sm text-slate-500">Resource type data will appear here.</p>}
          {charts.resourceStatusDistribution.length > 0 && (
            <div className="mt-3 border-t border-slate-800 pt-3">
              <p className="mb-2 text-xs font-medium text-slate-400">Resource status</p>
              <div className="space-y-2">
                {charts.resourceStatusDistribution.map((status, index) => (
                  <div key={status.name} className="flex items-center gap-2 text-xs">
                    <span className="w-14 text-slate-400">{status.name}</span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full rounded-full" style={{ width: `${summary.totalResources ? (status.count / summary.totalResources) * 100 : 0}%`, backgroundColor: COLORS[(index + 2) % COLORS.length] }} />
                    </div>
                    <span className="w-5 text-right text-slate-300">{status.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-center gap-2"><AlertTriangle size={17} className="text-amber-300" /><h2 className="font-semibold">Recent alerts</h2></div>
          {recentAlerts.length ? <div className="mt-4 space-y-3">{recentAlerts.map((alert) => <article key={alert._id} className="border-b border-slate-800 pb-3 last:border-0"><div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-medium">{alert.title}</p><StatusBadge status={alert.severity} /></div><p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">{alert.message}</p><p className="mt-1 text-[10px] text-slate-500">{new Date(alert.createdAt).toLocaleDateString()}</p></article>)}</div> : <p className="py-12 text-center text-sm text-slate-500">You are all caught up—no active alerts.</p>}
        </section>

        <section className="rounded-xl border border-slate-800 bg-panel p-5">
          <div className="flex items-center gap-2"><Sparkles size={17} className="text-violet-300" /><h2 className="font-semibold">Savings opportunities</h2></div>
          {recommendations.length ? <div className="mt-4 space-y-3">{recommendations.slice(0, 4).map((item) => <article key={item._id} className="rounded-lg bg-slate-900/60 p-3"><div className="flex items-start justify-between gap-2"><p className="text-sm font-medium">{item.title}</p><span className="whitespace-nowrap text-xs font-semibold text-accent">{currency.format(item.estimatedSavings)}/mo</span></div><p className="mt-1 text-xs leading-5 text-slate-400">{item.recommendation}</p></article>)}</div> : <div className="py-10 text-center"><PiggyBank className="mx-auto text-slate-500" size={23} /><p className="mt-2 text-sm text-slate-400">No recommendations yet.</p><p className="mt-1 text-xs text-slate-500">Opportunities appear as usage data is analyzed.</p></div>}
        </section>
      </div>

      <section className="mt-5 rounded-xl border border-slate-800 bg-panel p-5">
        <div className="flex items-center justify-between"><div className="flex items-center gap-2"><Activity size={17} className="text-sky-300" /><h2 className="font-semibold">Recent activity</h2></div><span className="text-xs text-slate-500">{recentActivity.length} recent updates</span></div>
        {recentActivity.length ? <div className="mt-4 divide-y divide-slate-800">{recentActivity.map((item, index) => <div key={`${item.resourceName}-${item.occurredAt}-${index}`} className="flex items-center justify-between gap-4 py-3"><p className="text-sm text-slate-300"><span className="font-medium">{item.resourceName}</span><span className="mx-2 text-slate-600">·</span><span className="text-slate-400">{item.description}</span></p><time className="shrink-0 text-xs text-slate-500">{new Date(item.occurredAt).toLocaleDateString()}</time></div>)}</div> : <p className="py-8 text-center text-sm text-slate-500">Resource activity will appear here.</p>}
      </section>
      <p className="mt-5 text-[11px] text-slate-600"><ArrowUpRight className="mr-1 inline" size={12} /> Estimates use sample cloud usage data and are not provider billing records. <Cpu className="ml-1 inline" size={12} /></p>
    </div>
  );
}
