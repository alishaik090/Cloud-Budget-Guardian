import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { FormField } from "../../components/common/form-field";
import { useAuth } from "../../context/auth-context";
import { getApiErrorMessage } from "../../services/api";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters").max(128)
    .regex(/[a-z]/, "Include a lowercase letter")
    .regex(/[A-Z]/, "Include an uppercase letter")
    .regex(/[0-9]/, "Include a number"),
});
type RegisterValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: createAccount, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [formError, setFormError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  const onSubmit = handleSubmit(async (values) => {
    setFormError("");
    try {
      await createAccount(values);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      setFormError(getApiErrorMessage(error, "Unable to create your account. Try again."));
    }
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 py-10 text-slate-100">
      <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-panel p-8 shadow-2xl shadow-black/20">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-accent/10 p-2.5 text-accent"><ShieldCheck aria-hidden="true" size={22} /></span>
          <span className="text-sm font-semibold tracking-wide">CLOUD BUDGET GUARDIAN</span>
        </div>
        <p className="mt-8 text-sm font-medium text-accent">GET STARTED</p>
        <h1 className="mt-2 text-3xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-400">Set up a secure workspace for your cloud costs.</p>
        <form className="mt-7 space-y-4" onSubmit={onSubmit} noValidate>
          <FormField label="Full name" autoComplete="name" placeholder="Riley Cloud" {...register("name")} error={errors.name?.message} />
          <FormField label="Work email" type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} error={errors.email?.message} />
          <FormField label="Password" type="password" autoComplete="new-password" placeholder="At least 8 characters" {...register("password")} error={errors.password?.message} />
          {formError && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{formError}</p>}
          <button disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-ink transition hover:bg-emerald-300 disabled:opacity-60">
            {isSubmitting ? "Creating account..." : "Create account"} <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Already registered? <Link to="/login" className="font-medium text-accent hover:underline">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
