import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { FormField } from "../../components/common/form-field";
import { useAuth } from "../../context/auth-context";
import { getApiErrorMessage } from "../../services/api";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
type LoginValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    try {
      await login(values);
      const returnTo = (location.state as { from?: string } | null)?.from ?? "/dashboard";
      navigate(returnTo, { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Unable to sign in. Try again."));
    }
  });

  return (
    <main className="grid min-h-screen bg-ink text-slate-100 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden border-r border-slate-800 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-emerald-500/10 via-ink to-ink p-12 lg:flex lg:flex-col lg:justify-between">
        <Brand />
        <div className="relative z-10 max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Cloud cost operations</p>
          <h1 className="mt-5 text-5xl font-semibold leading-tight">Spend smarter.<br />Scale with confidence.</h1>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
            A clear view of your cloud footprint, budgets, and savings opportunities—built for teams that want control without the noise.
          </p>
        </div>
        <p className="text-xs text-slate-500">Cloud Budget Guardian · Cost governance workspace</p>
      </section>

      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <div className="mb-9 lg:hidden"><Brand /></div>
          <p className="text-sm font-medium text-accent">WELCOME BACK</p>
          <h2 className="mt-2 text-3xl font-semibold">Sign in to your workspace</h2>
          <p className="mt-2 text-sm text-slate-400">Use your work email to continue.</p>

          <form className="mt-8 space-y-5" onSubmit={onSubmit} noValidate>
            <FormField label="Work email" type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} error={errors.email?.message} />
            <FormField label="Password" type="password" autoComplete="current-password" placeholder="Your password" {...register("password")} error={errors.password?.message} />
            {formError && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{formError}</p>}
            <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-ink transition hover:bg-emerald-300 disabled:cursor-not-allowed disabled:opacity-60">
              {isSubmitting ? "Signing in..." : "Sign in"} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            New to Cloud Budget Guardian? <Link to="/register" className="font-medium text-accent hover:underline">Create an account</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="rounded-xl border border-accent/20 bg-accent/10 p-2.5 text-accent"><ShieldCheck aria-hidden="true" size={22} /></span>
      <span className="text-sm font-semibold tracking-wide">CLOUD BUDGET GUARDIAN</span>
    </div>
  );
}
