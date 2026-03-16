import { NavLink } from "react-router-dom";
import HealthBadge from "./HealthBadge";

type HeaderProps = {
  healthStatus: string;
};

export default function Header({ healthStatus }: HeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-white/10 px-6 py-4">
      <div>
        <h1 className="text-2xl font-display tracking-tight text-white">AI Log Root Cause Analyzer</h1>
        <p className="text-sm text-slate-400 text-balance">
          Operational insights and incident analysis in one place.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav className="flex gap-2 text-xs uppercase tracking-wide text-slate-300 lg:hidden">
          {[
            { label: "Dashboard", path: "/" },
            { label: "Upload", path: "/upload" },
            { label: "Incidents", path: "/incidents" }
          ].map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `rounded-full border px-3 py-1 ${
                  isActive ? "border-cyan-500/50 text-cyan-100" : "border-white/10 hover:bg-white/5"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <div className="hidden sm:block text-xs text-slate-400">
            Backend health
          </div>
          <HealthBadge status={healthStatus} />
        </div>
      </div>
    </header>
  );
}
