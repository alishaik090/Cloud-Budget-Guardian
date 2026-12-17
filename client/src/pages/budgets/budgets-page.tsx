import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { EmptyState, ErrorState } from "../../components/common/feedback-state";
import { FormField } from "../../components/common/form-field";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { cloudService } from "../../services/cloud.service";
import { getApiErrorMessage } from "../../services/api";

const schema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid month"),
  budgetLimit: z.number().positive("Budget must be greater than zero"),
});
type BudgetForm = z.infer<typeof schema>;
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const thisMonth = new Date().toISOString().slice(0, 7);

export default function BudgetsPage() {
  const [editingId, setEditingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const budgets = useQuery({ queryKey: ["budgets"], queryFn: cloudService.getBudgets });
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<BudgetForm>({
    resolver: zodResolver(schema),
    defaultValues: { month: thisMonth, budgetLimit: 1000 },
  });
  useEffect(() => {
    const editing = budgets.data?.find((budget) => budget._id === editingId);
    if (editing) reset({ month: editing.month, budgetLimit: editing.budgetLimit });
  }, [budgets.data, editingId, reset]);

  const save = useMutation({
    mutationFn: (values: BudgetForm) => editingId
      ? cloudService.updateBudget(editingId, values)
      : cloudService.createBudget(values),
    onSuccess: async () => {
      reset({ month: thisMonth, budgetLimit: 1000 });
      setEditingId(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });
  const remove = useMutation({
    mutationFn: cloudService.deleteBudget,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["budgets"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
      ]);
    },
  });
  const onSubmit = handleSubmit((values) => save.mutate(values));
  const existingMonths = new Set((budgets.data ?? []).filter((item) => item._id !== editingId).map((item) => item.month));
  const duplicateMonth = existingMonths.has(watch("month"));

  return (
    <div>
      <PageHeader eyebrow="Cost governance" title="Budgets" description="Set spend guardrails and monitor monthly utilization." />
      {budgets.isPending ? <LoadingState label="Loading budgets" /> : budgets.isError ? <ErrorState message="Unable to load budgets." onRetry={() => void budgets.refetch()} /> : (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.65fr)]">
          <section className="space-y-4">
            {budgets.data.length ? budgets.data.map((budget) => {
              const utilization = Math.min(100, budget.percentUsed);
              const tone = budget.percentUsed >= 100 ? "bg-rose-400" : budget.percentUsed >= 80 ? "bg-amber-400" : "bg-accent";
              return (
                <article key={budget._id} className="rounded-xl border border-slate-800 bg-panel p-5 md:p-6">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div><p className="text-xs uppercase tracking-wider text-slate-500">{budget.month}</p><h2 className="mt-1 text-lg font-semibold">Monthly budget</h2></div>
                    <div className="flex gap-3"><button onClick={() => setEditingId(budget._id)} className="text-xs font-medium text-sky-300 hover:underline">Edit</button><button onClick={() => window.confirm(`Delete the ${budget.month} budget?`) && remove.mutate(budget._id)} className="text-xs font-medium text-rose-300 hover:underline">Delete</button></div>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <MoneyValue label="Budget limit" value={currency.format(budget.budgetLimit)} />
                    <MoneyValue label="Current estimated spend" value={currency.format(budget.currentSpend)} />
                    <MoneyValue label={budget.percentUsed >= 100 ? "Over budget" : "Remaining"} value={currency.format(budget.remainingBudget)} />
                  </div>
                  <div className="mt-5 flex items-center justify-between text-xs"><span className="text-slate-400">Utilization</span><span className={budget.percentUsed >= 80 ? "text-amber-300" : "text-slate-300"}>{budget.percentUsed.toFixed(1)}%</span></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"><div className={`h-full rounded-full ${tone}`} style={{ width: `${utilization}%` }} /></div>
                  {budget.percentUsed >= 100 && <p className="mt-3 text-xs text-rose-300">Monthly spend has reached or exceeded this budget.</p>}
                  {budget.percentUsed >= 80 && budget.percentUsed < 100 && <p className="mt-3 text-xs text-amber-300">Spend has passed the 80% warning threshold.</p>}
                </article>
              );
            }) : <EmptyState title="No budgets configured" description="Create a monthly budget to track usage and get alerts at 80% and 100%." />}
          </section>

          <section className="h-fit rounded-xl border border-slate-800 bg-panel p-5">
            <h2 className="text-base font-semibold">{editingId ? "Edit budget" : "Create monthly budget"}</h2>
            <p className="mt-1 text-xs leading-5 text-slate-500">Spend is estimated from your resource monthly costs.</p>
            <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
              <FormField label="Budget month" type="month" {...register("month")} error={errors.month?.message} />
              <FormField label="Monthly limit (USD)" type="number" min="0.01" step="0.01" {...register("budgetLimit", { valueAsNumber: true })} error={errors.budgetLimit?.message} />
              {save.isError && <p role="alert" className="text-xs text-rose-300">{getApiErrorMessage(save.error, "Unable to save this budget.")}</p>}
              {remove.isError && <p role="alert" className="text-xs text-rose-300">{getApiErrorMessage(remove.error, "Unable to delete this budget.")}</p>}
              {duplicateMonth && <p className="text-xs text-amber-300">A budget already exists for this month.</p>}
              <div className="flex gap-2">
                <button disabled={save.isPending || duplicateMonth} className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink hover:bg-emerald-300 disabled:opacity-50">{save.isPending ? "Saving..." : editingId ? "Save changes" : "Create budget"}</button>
                {editingId && <button type="button" onClick={() => { setEditingId(null); reset({ month: thisMonth, budgetLimit: 1000 }); }} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300">Cancel</button>}
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function MoneyValue({ label, value }: { label: string; value: string }) {
  return <div><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-base font-semibold">{value}</p></div>;
}
