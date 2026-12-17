import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import { ErrorState } from "../../components/common/feedback-state";
import { FormField } from "../../components/common/form-field";
import { LoadingState } from "../../components/common/loading-state";
import { PageHeader } from "../../components/common/page-header";
import { getApiErrorMessage } from "../../services/api";
import { cloudService } from "../../services/cloud.service";
import type { CloudProvider, ResourceInput, ResourceType } from "../../types/cloud";

const providers: CloudProvider[] = ["AWS", "Azure", "Google Cloud"];
const types: ResourceType[] = ["Virtual Machine", "Database", "Storage", "Kubernetes Cluster", "Load Balancer", "Container", "Serverless Function"];

const schema = z.object({
  resourceName: z.string().trim().min(2, "Use at least 2 characters").max(120),
  provider: z.enum(providers),
  type: z.enum(types),
  region: z.string().trim().min(1, "Enter a region").max(80),
  monthlyCost: z.number().min(0, "Cost cannot be negative"),
  cpuUsage: z.number().min(0).max(100, "CPU must be between 0 and 100"),
  memoryUsage: z.number().min(0).max(100, "Memory must be between 0 and 100"),
  lastActive: z.string().min(1, "Select a last active date"),
});
type FormValues = z.infer<typeof schema>;

function localDateTime(value: string) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export default function ResourceFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const resource = useQuery({
    queryKey: ["resource", id],
    queryFn: () => cloudService.getResource(id!),
    enabled: isEditing,
  });
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      resourceName: "",
      provider: "AWS",
      type: "Virtual Machine",
      region: "",
      monthlyCost: 0,
      cpuUsage: 0,
      memoryUsage: 0,
      lastActive: localDateTime(new Date().toISOString()),
    },
  });

  useEffect(() => {
    if (!resource.data) return;
    reset({
      resourceName: resource.data.resourceName,
      provider: resource.data.provider,
      type: resource.data.type,
      region: resource.data.region,
      monthlyCost: resource.data.monthlyCost,
      cpuUsage: resource.data.cpuUsage,
      memoryUsage: resource.data.memoryUsage,
      lastActive: localDateTime(resource.data.lastActive),
    });
  }, [resource.data, reset]);

  const save = useMutation({
    mutationFn: (values: ResourceInput) => {
      if (!id) return cloudService.createResource(values);
      return cloudService.updateResource(id, values);
    },
    onSuccess: async (saved) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["resources"] }),
        queryClient.invalidateQueries({ queryKey: ["dashboard"] }),
        queryClient.invalidateQueries({ queryKey: ["resource", id] }),
      ]);
      navigate(`/resources/${saved._id}`);
    },
  });

  if (isEditing && resource.isPending) return <LoadingState label="Loading resource details" />;
  if (isEditing && resource.isError) return <ErrorState message="Unable to load this resource." onRetry={() => void resource.refetch()} />;

  const onSubmit = handleSubmit((values) => save.mutate({
    ...values,
    lastActive: new Date(values.lastActive).toISOString(),
  }));
  const fieldError = (name: keyof FormValues) => errors[name]?.message?.toString();

  return (
    <div>
      <Link to={isEditing ? `/resources/${id}` : "/resources"} className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100"><ArrowLeft size={15} /> Back to resources</Link>
      <PageHeader eyebrow="Infrastructure inventory" title={isEditing ? "Edit resource" : "Add cloud resource"} description="Keep cost and utilization details current for useful recommendations." />
      <form onSubmit={onSubmit} noValidate className="max-w-3xl rounded-xl border border-slate-800 bg-panel p-5 md:p-7">
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Resource name" placeholder="production-api-01" {...register("resourceName")} error={fieldError("resourceName")} />
          <SelectField label="Cloud provider" error={fieldError("provider")} {...register("provider")}>
            {providers.map((provider) => <option key={provider} value={provider}>{provider}</option>)}
          </SelectField>
          <SelectField label="Resource type" error={fieldError("type")} {...register("type")}>
            {types.map((item) => <option key={item} value={item}>{item}</option>)}
          </SelectField>
          <FormField label="Region" placeholder="us-east-1" {...register("region")} error={fieldError("region")} />
          <FormField label="Monthly cost (USD)" type="number" min="0" step="0.01" {...register("monthlyCost", { valueAsNumber: true })} error={fieldError("monthlyCost")} />
          <FormField label="CPU utilization (%)" type="number" min="0" max="100" step="0.1" {...register("cpuUsage", { valueAsNumber: true })} error={fieldError("cpuUsage")} />
          <FormField label="Memory utilization (%)" type="number" min="0" max="100" step="0.1" {...register("memoryUsage", { valueAsNumber: true })} error={fieldError("memoryUsage")} />
          <FormField label="Last active" type="datetime-local" {...register("lastActive")} error={fieldError("lastActive")} />
        </div>
        <p className="mt-5 rounded-lg bg-slate-900/70 px-4 py-3 text-xs leading-5 text-slate-400">
          Resources below 10% CPU and 20% memory with no activity for over seven days are automatically marked idle.
        </p>
        {save.isError && <p role="alert" className="mt-4 text-sm text-rose-300">{getApiErrorMessage(save.error, "Unable to save this resource.")}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <Link to={isEditing ? `/resources/${id}` : "/resources"} className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">Cancel</Link>
          <button type="submit" disabled={save.isPending} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink hover:bg-emerald-300 disabled:opacity-60"><Save size={15} />{save.isPending ? "Saving..." : isEditing ? "Save changes" : "Add resource"}</button>
        </div>
      </form>
    </div>
  );
}

import type { SelectHTMLAttributes } from "react";

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

function SelectField({ label, error, id, children, ...props }: SelectFieldProps) {
  const fieldId = id ?? `select-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-medium text-slate-300">{label}</label>
      <select {...props} id={fieldId} aria-invalid={Boolean(error)} className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-100 outline-none focus:border-accent">
        {children}
      </select>
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
