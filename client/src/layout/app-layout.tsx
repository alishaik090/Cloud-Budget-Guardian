import {
  Bell,
  ChevronDown,
  Cloud,
  Gauge,
  Layers3,
  LogOut,
  Menu,
  Moon,
  Settings,
  ShieldCheck,
  Sun,
  WalletCards,
  WandSparkles,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/auth-context";

const navigation = [
  { label: "Overview", to: "/dashboard", icon: Gauge },
  { label: "Resources", to: "/resources", icon: Cloud },
  { label: "Budgets", to: "/budgets", icon: WalletCards },
  { label: "Alerts", to: "/alerts", icon: Bell },
  { label: "Recommendations", to: "/recommendations", icon: WandSparkles },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() =>
    window.localStorage.getItem("cbg_theme") === "light" ? "light" : "dark",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("cbg_theme", theme);
  }, [theme]);

  function signOut() {
    logout();
    navigate("/login", { replace: true });
  }

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-ink text-slate-100">
      {sidebarOpen && <button aria-label="Close navigation" onClick={closeSidebar} className="fixed inset-0 z-30 bg-black/60 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-[#0d1626] transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-lg bg-accent/10 p-2 text-accent"><ShieldCheck size={18} aria-hidden="true" /></span>
            <div>
              <p className="text-xs font-bold tracking-wide">CLOUD BUDGET</p>
              <p className="text-[10px] tracking-[0.18em] text-slate-500">GUARDIAN</p>
            </div>
          </div>
          <button aria-label="Close navigation" onClick={closeSidebar} className="rounded-md p-1 text-slate-400 hover:bg-slate-800 lg:hidden"><X size={18} /></button>
        </div>
        <div className="px-4 pt-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
          <nav className="space-y-1" aria-label="Main navigation">
            {navigation.map(({ label, to, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={closeSidebar}
                className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? "bg-accent/10 font-medium text-accent" : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"}`}
              >
                <Icon size={17} aria-hidden="true" /> {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t border-slate-800 p-4">
          <NavLink to="/settings" onClick={closeSidebar} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${isActive ? "bg-accent/10 text-accent" : "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"}`}>
            <Settings size={17} aria-hidden="true" /> Settings
          </NavLink>
          <button onClick={signOut} className="mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-400 transition hover:bg-slate-800/70 hover:text-slate-100">
            <LogOut size={17} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-ink/90 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"><Menu size={19} /></button>
            <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex"><Layers3 size={14} /> Cost workspace <span>/</span> <span className="text-slate-300">Overview</span></div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">Demo workspace</span>
            <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-medium text-amber-300">MOCK DATA</span>
            <button
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-lg border border-slate-800 p-2 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="hidden items-center gap-2 border-l border-slate-800 pl-3 sm:flex">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-400/10 text-xs font-semibold text-sky-300">{user?.name.slice(0, 1).toUpperCase() ?? "U"}</span>
              <span className="max-w-32 truncate text-xs text-slate-300">{user?.name}</span>
              <ChevronDown size={14} className="text-slate-500" aria-hidden="true" />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-7 md:px-8 md:py-9">
          <Outlet context={{ theme, setTheme }} />
        </main>
      </div>
    </div>
  );
}
