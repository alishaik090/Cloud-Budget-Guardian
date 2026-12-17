import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, CircleAlert, Info, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { EmptyState, ErrorState } from "../../components/common/feedback-state";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { StatusBadge } from "../../components/common/status-badge";
import { cloudService } from "../../services/cloud.service";
import { getApiErrorMessage } from "../../services/api";

type Filter = "open" | "resolved" | "all";

export default function AlertsPage() {
  const [filter, setFilter] = useState<Filter>("open");
  const [actionError, setActionError] = useState("");
  const queryClient = useQueryClient();
  const resolved = filter === "all" ? undefined : filter === "resolved";
  const alerts = useQuery({ queryKey: ["alerts", filter], queryFn: () => cloudService.getAlerts(resolved) });
  const update = useMutation({
    mutationFn: ({ id, value }: { id: string; value: boolean }) => cloudService.resolveAlert(id, value),
    onSuccess: async () => {
      setActionError("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["alerts"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error) => setActionError(getApiErrorMessage(error, "Unable to update this alert.")),
  });

  const items = alerts.data ?? [];
  const critical = items.filter((item) => item.severity === "Critical" && !item.resolved).length;
  const warning = items.filter((item) => item.severity === "Warning" && !item.resolved).length;

  return (
    <div>
      <PageHeader eyebrow="Operations" title="Alerts" description="Review budget thresholds and cloud resource health signals." action={<label className="text-xs text-slate-400">Show <select value={filter} onChange={(event) => setFilter(event.target.value as Filter)} className="ml-2 rounded-lg border border-slate-700 bg-slate-950/50 px-3 py-2 text-sm text-slate-200"><option value="open">Open alerts</option><option value="resolved">Resolved</option><option value="all">All alerts</option></select></label>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <AlertSummary label="Open alerts" value={items.filter((item) => !item.resolved).length} icon={Bell} tone="blue" />
        <AlertSummary label="Critical" value={critical} icon={CircleAlert} tone="red" />
        <AlertSummary label="Warnings" value={warning} icon={TriangleAlert} tone="amber" />
      </div>
      {actionError && <div className="mb-4"><ErrorState message={actionError} /></div>}
      {alerts.isPending ? <LoadingState label="Loading alerts" /> : alerts.isError ? <ErrorState message="Unable to load alerts." onRetry={() => void alerts.refetch()} /> : items.length === 0 ? (
        <EmptyState title={filter === "open" ? "No open alerts" : "No alerts found"} description={filter === "open" ? "You're all caught up. New alerts will appear here." : "Try another filter or wait for cloud activity."} />
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-800 bg-panel">
          <div className="divide-y divide-slate-800">
            {items.map((alert) => (
              <article key={alert._id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-3">
                  <AlertIcon severity={alert.severity} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold">{alert.title}</h2><StatusBadge status={alert.severity} />{alert.resolved && <StatusBadge status="Resolved" />}</div>
                    <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">{alert.message}</p>
                    <p className="mt-2 text-xs text-slate-500">{alert.resourceId?.resourceName ? `Resource: ${alert.resourceId.resourceName} · ` : ""}{new Date(alert.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <button disabled={update.isPending} onClick={() => update.mutate({ id: alert._id, value: !alert.resolved })} className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                  <Check size={14} /> {alert.resolved ? "Reopen" : "Mark resolved"}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function AlertIcon({ severity }: { severity: string }) {
  const Icon = severity === "Critical" ? CircleAlert : severity === "Warning" ? TriangleAlert : Info;
  const color = severity === "Critical" ? "text-rose-300 bg-rose-400/10" : severity === "Warning" ? "text-amber-300 bg-amber-400/10" : "text-sky-300 bg-sky-400/10";
  return <span className={`mt-0.5 rounded-lg p-2 ${color}`}><Icon size={16} aria-hidden="true" /></span>;
}

function AlertSummary({ label, value, icon: Icon, tone }: { label: string; value: number; icon: typeof Bell; tone: "blue" | "red" | "amber" }) {
  const tones = { blue: "text-sky-300 bg-sky-400/10", red: "text-rose-300 bg-rose-400/10", amber: "text-amber-300 bg-amber-400/10" };
  return <div className="rounded-xl border border-slate-800 bg-panel p-4"><div className="flex items-center justify-between"><p className="text-xs text-slate-500">{label}</p><span className={`rounded-lg p-2 ${tones[tone]}`}><Icon size={16} /></span></div><p className="mt-2 text-2xl font-semibold">{value}</p></div>;
}
