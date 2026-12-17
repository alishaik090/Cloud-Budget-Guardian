import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Plus, Search, Trash2 } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState } from "../../components/common/feedback-state";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { StatusBadge } from "../../components/common/status-badge";
import { getApiErrorMessage } from "../../services/api";
import { cloudService } from "../../services/cloud.service";
import type { CloudProvider, ResourceType } from "../../types/cloud";

const providers: CloudProvider[] = ["AWS", "Azure", "Google Cloud"];
const types: ResourceType[] = ["Virtual Machine", "Database", "Storage", "Kubernetes Cluster", "Load Balancer", "Container", "Serverless Function"];
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });

export default function ResourcesPage() {
  const [search, setSearch] = useState("");
  const [provider, setProvider] = useState("");
  const [type, setType] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [actionError, setActionError] = useState("");
  const deferredSearch = useDeferredValue(search);
  const queryClient = useQueryClient();
  const query = { page, limit: 10, search: deferredSearch, provider, type, status, sortBy, order };
  const resources = useQuery({ queryKey: ["resources", query], queryFn: () => cloudService.getResources(query) });
  const deletion = useMutation({
    mutationFn: cloudService.deleteResource,
    onSuccess: async () => {
      setActionError("");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["resources"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
    onError: (error) => setActionError(getApiErrorMessage(error, "Unable to delete this resource.")),
  });

  function changeSort(key: string) {
    if (sortBy === key) setOrder(order === "asc" ? "desc" : "asc");
    else {
      setSortBy(key);
      setOrder("asc");
    }
    setPage(1);
  }

  function removeResource(id: string, name: string) {
    if (window.confirm(`Delete "${name}"? This cannot be undone.`)) deletion.mutate(id);
  }

  const rows = resources.data?.data ?? [];
  const pagination = resources.data?.pagination;

  return (
    <div>
      <PageHeader
        eyebrow="Infrastructure inventory"
        title="Cloud resources"
        description="Review cost, utilization, and status across your cloud footprint."
        action={<Link to="/resources/new" className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-emerald-300"><Plus size={16} /> Add resource</Link>}
      />
      <section className="rounded-xl border border-slate-800 bg-panel p-4 md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <label className="relative min-w-0 flex-1">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search resources..." className="w-full rounded-lg border border-slate-700 bg-slate-950/50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent" />
          </label>
          <div className="grid grid-cols-3 gap-2 lg:w-[510px]">
            <FilterSelect ariaLabel="Filter by provider" value={provider} onChange={(value) => { setProvider(value); setPage(1); }} options={providers} placeholder="All providers" />
            <FilterSelect ariaLabel="Filter by type" value={type} onChange={(value) => { setType(value); setPage(1); }} options={types} placeholder="All types" />
            <FilterSelect ariaLabel="Filter by status" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={["Active", "Idle", "Stopped"]} placeholder="All status" />
          </div>
        </div>
        {actionError && <div className="mt-4"><ErrorState message={actionError} /></div>}
        {resources.isPending ? <LoadingState label="Loading cloud resources" /> : resources.isError ? (
          <div className="mt-4"><ErrorState message="Unable to load resources. Check the API connection and try again." onRetry={() => void resources.refetch()} /></div>
        ) : rows.length === 0 ? (
          <div className="mt-5"><EmptyState title="No resources match your filters" description="Try changing your search or add your first cloud resource." /></div>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="border-b border-slate-800 text-xs text-slate-500">
                  <tr>
                    <SortHeader label="Resource" sortKey="resourceName" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="Provider" sortKey="provider" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="Type" sortKey="type" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="Region" sortKey="region" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="Monthly cost" sortKey="monthlyCost" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="CPU / memory" sortKey="cpuUsage" current={sortBy} order={order} onSort={changeSort} />
                    <SortHeader label="Status" sortKey="status" current={sortBy} order={order} onSort={changeSort} />
                    <th className="px-3 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {rows.map((resource) => (
                    <tr key={resource._id} className="transition hover:bg-slate-800/30">
                      <td className="px-3 py-3.5"><Link to={`/resources/${resource._id}`} className="font-medium text-slate-100 hover:text-accent">{resource.resourceName}</Link><p className="mt-0.5 text-[11px] text-slate-500">Last active {new Date(resource.lastActive).toLocaleDateString()}</p></td>
                      <td className="px-3 py-3.5 text-slate-300">{resource.provider}</td>
                      <td className="px-3 py-3.5 text-slate-400">{resource.type}</td>
                      <td className="px-3 py-3.5 text-slate-400">{resource.region}</td>
                      <td className="px-3 py-3.5 font-medium text-slate-200">{currency.format(resource.monthlyCost)}</td>
                      <td className="px-3 py-3.5 text-xs text-slate-400">{resource.cpuUsage}% / {resource.memoryUsage}%</td>
                      <td className="px-3 py-3.5"><StatusBadge status={resource.status} /></td>
                      <td className="px-3 py-3.5"><div className="flex items-center justify-end gap-3"><Link to={`/resources/${resource._id}/edit`} className="text-xs text-sky-300 hover:underline">Edit</Link><button aria-label={`Delete ${resource.resourceName}`} disabled={deletion.isPending} onClick={() => removeResource(resource._id, resource.resourceName)} className="text-slate-500 hover:text-rose-300 disabled:opacity-40"><Trash2 size={15} /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">{pagination?.total ?? 0} resources · Page {pagination?.page ?? 1} of {Math.max(1, pagination?.pages ?? 1)}</p>
              <div className="flex gap-2">
                <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40"><ChevronLeft size={14} /> Previous</button>
                <button disabled={page >= (pagination?.pages ?? 1)} onClick={() => setPage((value) => value + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 disabled:opacity-40">Next <ChevronRight size={14} /></button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function FilterSelect({ ariaLabel, value, onChange, options, placeholder }: {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder: string;
}) {
  return (
    <select aria-label={ariaLabel} value={value} onChange={(event) => onChange(event.target.value)} className="min-w-0 rounded-lg border border-slate-700 bg-slate-950/50 px-2 py-2.5 text-xs text-slate-300 outline-none focus:border-accent">
      <option value="">{placeholder}</option>
      {options.map((option) => <option key={option} value={option}>{option}</option>)}
    </select>
  );
}

function SortHeader({ label, sortKey, current, order, onSort }: {
  label: string;
  sortKey: string;
  current: string;
  order: "asc" | "desc";
  onSort: (key: string) => void;
}) {
  return (
    <th className="px-3 py-3 font-medium">
      <button onClick={() => onSort(sortKey)} className="inline-flex items-center gap-1 hover:text-slate-200">
        {label} {current === sortKey && (order === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );
}
