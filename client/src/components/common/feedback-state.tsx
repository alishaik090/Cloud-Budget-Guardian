import { AlertCircle, Inbox } from "lucide-react";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 text-sm text-rose-300">
      <div className="flex items-start gap-3"><AlertCircle size={18} className="mt-0.5 shrink-0" /> <p>{message}</p></div>
      {onRetry && <button onClick={onRetry} className="mt-3 text-xs font-medium underline underline-offset-4">Try again</button>}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-700 px-5 py-12 text-center">
      <Inbox className="mx-auto text-slate-500" size={24} aria-hidden="true" />
      <h2 className="mt-3 text-sm font-medium">{title}</h2>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </div>
  );
}
