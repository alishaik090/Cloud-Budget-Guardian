import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate, useOutletContext } from "react-router-dom";
import { LoadingState } from "../../components/common/loading-state";
import { authService } from "../../services/auth.service";
import { useAuth } from "../../context/auth-context";

interface LayoutContext {
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
}

type NotificationPreferences = {
  budgetAlerts: boolean;
  resourceAlerts: boolean;
  weeklySummary: boolean;
};

const defaultPreferences: NotificationPreferences = {
  budgetAlerts: true,
  resourceAlerts: true,
  weeklySummary: false,
};

function readPreferences(): NotificationPreferences {
  try {
    const stored = window.localStorage.getItem("cbg_notifications");
    return stored ? { ...defaultPreferences, ...JSON.parse(stored) as Partial<NotificationPreferences> } : defaultPreferences;
  } catch {
    return defaultPreferences;
  }
}

export default function SettingsPage() {
  const { theme, setTheme } = useOutletContext<LayoutContext>();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(readPreferences);
  const profile = useQuery({ queryKey: ["profile"], queryFn: authService.getProfile });

  function updatePreference(key: keyof NotificationPreferences, checked: boolean) {
    const next = { ...notifications, [key]: checked };
    setNotifications(next);
    window.localStorage.setItem("cbg_notifications", JSON.stringify(next));
  }

  function signOut() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <section>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Preferences</p>
      <h1 className="mt-2 text-3xl font-semibold">Settings</h1>
      <p className="mt-2 text-sm text-slate-400">Manage your profile and workspace preferences.</p>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800 bg-panel p-6">
          <h2 className="text-base font-semibold">Profile</h2>
          {profile.isPending ? <LoadingState label="Loading your profile" /> : profile.isError ? (
            <p role="alert" className="mt-4 text-sm text-rose-300">Unable to load your profile. Please sign in again.</p>
          ) : (
            <dl className="mt-5 space-y-4">
              <ProfileValue label="Full name" value={profile.data.name} />
              <ProfileValue label="Email address" value={profile.data.email} />
              <ProfileValue label="Role" value={profile.data.role} />
            </dl>
          )}
        </section>
        <section className="rounded-2xl border border-slate-800 bg-panel p-6">
          <h2 className="text-base font-semibold">Appearance</h2>
          <p className="mt-1 text-sm text-slate-400">Choose a display theme for this browser.</p>
          <div className="mt-5 flex gap-3">
            {(["dark", "light"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => setTheme(option)}
                className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${theme === option ? "border-accent bg-accent/10 text-accent" : "border-slate-700 text-slate-400 hover:border-slate-500"}`}
              >
                {option}
              </button>
            ))}
          </div>
          <p className="mt-6 border-t border-slate-800 pt-5 text-xs leading-5 text-slate-500">
            Cloud provider connections and notification integrations are not enabled in this demo.
          </p>
        </section>
        <section className="rounded-2xl border border-slate-800 bg-panel p-6">
          <h2 className="text-base font-semibold">Notification preferences</h2>
          <p className="mt-1 text-sm text-slate-400">Choose alert categories to save for this browser.</p>
          <div className="mt-5 space-y-4">
            <PreferenceToggle label="Budget threshold alerts" checked={notifications.budgetAlerts} onChange={(value) => updatePreference("budgetAlerts", value)} />
            <PreferenceToggle label="Resource health alerts" checked={notifications.resourceAlerts} onChange={(value) => updatePreference("resourceAlerts", value)} />
            <PreferenceToggle label="Weekly cost summary" checked={notifications.weeklySummary} onChange={(value) => updatePreference("weeklySummary", value)} />
          </div>
          <p className="mt-4 text-xs text-slate-500">Saved locally for this demo. Alert delivery by email or push is not configured.</p>
        </section>
        <section className="rounded-2xl border border-slate-800 bg-panel p-6">
          <h2 className="text-base font-semibold">Security</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">Your authentication token is kept in this browser session. Sign out to clear the local session.</p>
          <button onClick={signOut} className="mt-5 rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800">Sign out</button>
        </section>
      </div>
    </section>
  );
}

function PreferenceToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex items-center justify-between gap-4 text-sm text-slate-300">
      {label}
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="h-4 w-4 accent-emerald-400" />
    </label>
  );
}

function ProfileValue({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-200">{value}</dd>
    </div>
  );
}
