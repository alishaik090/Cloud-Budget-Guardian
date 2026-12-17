import { LoaderCircle } from "lucide-react";

export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-2 py-8 text-sm text-slate-400">
      <LoaderCircle aria-hidden="true" className="animate-spin" size={18} />
      {label}
    </div>
  );
}
