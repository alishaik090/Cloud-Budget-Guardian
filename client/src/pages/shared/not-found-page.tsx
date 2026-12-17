import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-center text-slate-100">
      <div>
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent"><ShieldCheck size={26} /></div>
        <p className="mt-7 text-xs font-semibold tracking-[0.2em] text-accent">ERROR 404</p>
        <h1 className="mt-2 text-3xl font-semibold">This page isn’t in your cloud</h1>
        <p className="mt-3 text-sm text-slate-400">The address may have changed, or the page may no longer be available.</p>
        <Link to="/dashboard" className="mt-6 inline-flex rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-ink hover:bg-emerald-300">Back to dashboard</Link>
      </div>
    </main>
  );
}
