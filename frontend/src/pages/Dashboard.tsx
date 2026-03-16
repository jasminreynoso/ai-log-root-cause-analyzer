import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { demoIncidents, getHealth, getIncidents } from "../services/api";
import { IncidentRow, IncidentsResponse } from "../types/incident";
import StatCard from "../components/StatCard";

const severityColors: Record<string, string> = {
  Critical: "#f0b429",
  Warning: "#17a2b8",
  Info: "#94a3b8"
};

const buildSeverity = (message: string) => {
  const lowered = message.toLowerCase();
  if (lowered.includes("timeout") || lowered.includes("failed") || lowered.includes("unavailable")) {
    return { label: "Critical", className: "text-amber-200" };
  }
  if (lowered.includes("warn") || lowered.includes("retry")) {
    return { label: "Warning", className: "text-cyan-200" };
  }
  return { label: "Info", className: "text-slate-300" };
};

const toIncidentRows = (payload: IncidentsResponse): IncidentRow[] =>
  payload.incidents.map((incident) => {
    const severity = buildSeverity(incident.top_error);
    return {
      incident_id: incident.incident_id,
      service: incident.services.join(", "),
      error_pattern: incident.top_error,
      occurrence_count: incident.occurrence_count,
      severity: severity.label,
      severityClass: severity.className,
      first_seen: incident.start_time,
      last_seen: incident.end_time,
      status: "Open"
    };
  });

export default function Dashboard() {
  const [data, setData] = useState<IncidentsResponse | null>(null);
  const [health, setHealth] = useState("unknown");
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const [incidentsResult, healthResult] = await Promise.all([getIncidents(), getHealth()]);
      if (!active) return;
      const incidents = incidentsResult.data;
      if (incidents.incidents.length === 0) {
        setData(demoIncidents);
        setUsingDemo(true);
      } else {
        setData(incidents);
        setUsingDemo(Boolean(incidentsResult.usedFallback));
      }
      setHealth(healthResult.data.status);
      setError(incidentsResult.error || healthResult.error);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => (data ? toIncidentRows(data) : []), [data]);

  const totalIncidents = rows.length;
  const totalLogs = rows.reduce((sum, item) => sum + item.occurrence_count, 0);

  const incidentsByService = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((row) => {
      row.service.split(", ").forEach((service) => {
        map.set(service, (map.get(service) || 0) + row.occurrence_count);
      });
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [rows]);

  const mostAffectedService =
    [...incidentsByService].sort((a, b) => b.value - a.value)[0]?.name || "-";
  const mostCommonError = data?.repeated_errors[0] || rows[0]?.error_pattern || "-";

  const incidentsBySeverity = useMemo(() => {
    const map = new Map<string, number>();
    rows.forEach((row) => {
      map.set(row.severity, (map.get(row.severity) || 0) + row.occurrence_count);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [rows]);

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      )}
      {usingDemo && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
          Showing demo data. Upload logs to see real incidents.
        </div>
      )}

      {loading ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={`stat-skeleton-${index}`}
              className="rounded-2xl border border-white/10 bg-ink-800/60 p-4 shadow-card animate-pulse"
            >
              <div className="h-3 w-20 rounded bg-white/10"></div>
              <div className="mt-3 h-6 w-24 rounded bg-white/10"></div>
              <div className="mt-2 h-3 w-16 rounded bg-white/5"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <StatCard label="Total incidents" value={totalIncidents} />
          <StatCard label="Total log entries" value={totalLogs} />
          <StatCard label="Most affected service" value={mostAffectedService} />
          <StatCard label="Common error" value={mostCommonError} />
          <StatCard label="System health" value={health} helper="Live check" />
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-5 shadow-card">
          <div className="text-sm text-slate-300">Incidents by Service</div>
          <div className="mt-4 h-64">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-white/5"></div>
            ) : incidentsByService.length === 0 ? (
              <div className="grid h-full place-items-center rounded-xl border border-white/10 bg-white/5 text-sm text-slate-400">
                No incident data yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={incidentsByService}>
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1f2937" }} />
                  <Bar dataKey="value" fill="#3bb9cf" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-5 shadow-card">
          <div className="text-sm text-slate-300">Incidents by Severity</div>
          <div className="mt-4 h-64">
            {loading ? (
              <div className="h-full w-full animate-pulse rounded-xl bg-white/5"></div>
            ) : incidentsBySeverity.length === 0 ? (
              <div className="grid h-full place-items-center rounded-xl border border-white/10 bg-white/5 text-sm text-slate-400">
                No severity signals yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={incidentsBySeverity} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90}>
                    {incidentsBySeverity.map((entry) => (
                      <Cell key={entry.name} fill={severityColors[entry.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1f2937" }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-300">Recent incidents</div>
            <div className="text-xs text-slate-500">Latest grouped signals</div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/incidents")}
            className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-wide text-slate-300 hover:bg-white/5"
          >
            View all
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-[0.2em] text-slate-500">
              <tr>
                <th className="pb-3">Incident</th>
                <th className="pb-3">Service</th>
                <th className="pb-3">Error</th>
                <th className="pb-3">Occurrences</th>
                <th className="pb-3">Severity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array.from({ length: 4 }).map((_, index) => (
                  <tr key={`recent-skeleton-${index}`}>
                    <td className="py-4">
                      <div className="h-4 w-16 rounded bg-white/10"></div>
                    </td>
                    <td className="py-4">
                      <div className="h-4 w-20 rounded bg-white/10"></div>
                    </td>
                    <td className="py-4">
                      <div className="h-4 w-40 rounded bg-white/10"></div>
                    </td>
                    <td className="py-4">
                      <div className="h-4 w-12 rounded bg-white/10"></div>
                    </td>
                    <td className="py-4">
                      <div className="h-4 w-16 rounded bg-white/10"></div>
                    </td>
                  </tr>
                ))
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-slate-400">
                    No incidents yet. Upload logs to populate the dashboard.
                  </td>
                </tr>
              ) : (
                rows.slice(0, 5).map((row) => (
                  <tr
                    key={row.incident_id}
                    className="table-row-hover cursor-pointer"
                    onClick={() => navigate(`/incidents/${row.incident_id}`)}
                  >
                    <td className="py-3 font-semibold text-white">#{row.incident_id}</td>
                    <td className="py-3 text-slate-200">{row.service}</td>
                    <td className="py-3 text-slate-300">{row.error_pattern}</td>
                    <td className="py-3 text-slate-200">{row.occurrence_count}</td>
                    <td className="py-3">
                      <span className={`rounded-full border border-white/10 px-2 py-1 text-xs ${row.severityClass}`}>
                        {row.severity}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
