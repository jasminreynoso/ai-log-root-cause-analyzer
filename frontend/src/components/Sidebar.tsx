import { NavLink } from "react-router-dom";

const navItems = [
  { label: "Dashboard", path: "/" },
  { label: "Upload Logs", path: "/upload" },
  { label: "Incidents", path: "/incidents" }
];

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-64 bg-ink-800 border-r border-white/10 p-6 gap-8">
      <div className="text-lg font-display tracking-wide text-white">AI Log RCA</div>
      <nav className="flex flex-col gap-2 text-sm">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `rounded-lg px-4 py-2 transition ${
                isActive
                  ? "bg-slateblue-600 text-white shadow"
                  : "text-slate-300 hover:bg-white/5"
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto text-xs text-slate-400">
        Incident analysis workspace - v0.1
      </div>
    </aside>
  );
}
