import { useQuery } from "@tanstack/react-query";
import { ArrowDownRight, ExternalLink, Sparkles, WandSparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState } from "../../components/common/feedback-state";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { StatusBadge } from "../../components/common/status-badge";
import { cloudService } from "../../services/cloud.service";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function RecommendationsPage() {
  const recommendations = useQuery({ queryKey: ["recommendations"], queryFn: cloudService.getRecommendations });
  if (recommendations.isPending) return <LoadingState label="Analyzing savings opportunities" />;
  if (recommendations.isError) return <ErrorState message="Unable to load recommendations." onRetry={() => void recommendations.refetch()} />;
  const openItems = recommendations.data.filter((item) => item.status === "Open");
  const monthlySavings = openItems.reduce((sum, item) => sum + item.estimatedSavings, 0);

  return (
    <div>
      <PageHeader eyebrow="Cost optimization" title="Recommendations" description="Actionable opportunities to improve efficiency and lower spend." />
      <section className="mb-6 flex flex-col gap-4 rounded-xl border border-accent/20 bg-accent/5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3"><span className="rounded-xl bg-accent/10 p-3 text-accent"><ArrowDownRight size={20} /></span><div><p className="text-sm font-medium">Estimated savings opportunity</p><p className="mt-1 text-xs text-slate-400">Across {openItems.length} open recommendation{openItems.length === 1 ? "" : "s"}</p></div></div>
        <p className="text-2xl font-semibold text-accent">{currency.format(monthlySavings)}<span className="ml-1 text-xs font-normal text-slate-400">/ month</span></p>
      </section>

      {recommendations.data.length === 0 ? <EmptyState title="No recommendations yet" description="Recommendations appear as resource utilization is analyzed." /> : (
        <div className="grid gap-4 lg:grid-cols-2">
          {recommendations.data.map((item) => (
            <article key={item._id} className="rounded-xl border border-slate-800 bg-panel p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3"><span className="rounded-lg bg-violet-400/10 p-2 text-violet-300"><WandSparkles size={17} /></span><div><h2 className="font-semibold">{item.title}</h2><p className="mt-1 text-xs text-slate-500">{item.resourceId?.resourceName ?? "Cloud resource"}</p></div></div>
                <StatusBadge status={item.priority} />
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-400">{item.recommendation}</p>
              <div className="mt-5 flex items-end justify-between border-t border-slate-800 pt-4">
                <div><p className="text-[11px] uppercase tracking-wider text-slate-500">Estimated savings</p><p className="mt-1 text-lg font-semibold text-accent">{currency.format(item.estimatedSavings)}<span className="ml-1 text-xs font-normal text-slate-500">/ mo</span></p></div>
                <div className="flex items-center gap-3"><StatusBadge status={item.status} />{item.resourceId && <Link aria-label={`View ${item.resourceId.resourceName}`} to={`/resources/${item.resourceId._id}`} className="rounded-lg border border-slate-700 p-2 text-slate-400 hover:text-slate-100"><ExternalLink size={14} /></Link>}</div>
              </div>
            </article>
          ))}
        </div>
      )}
      <p className="mt-5 flex items-center gap-2 text-xs text-slate-500"><Sparkles size={13} /> Savings are estimates based on monthly resource costs and current utilization.</p>
    </div>
  );
}
