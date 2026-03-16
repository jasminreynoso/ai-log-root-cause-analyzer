import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import IncidentFilters from "../components/IncidentFilters";
import IncidentTable from "../components/IncidentTable";
import { demoIncidents, getIncidents } from "../services/api";
import { IncidentRow, IncidentsResponse } from "../types/incident";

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

export default function Incidents() {
  const [data, setData] = useState<IncidentsResponse | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [usingDemo, setUsingDemo] = useState(false);
  const [search, setSearch] = useState("");
  const [service, setService] = useState("");
  const [severity, setSeverity] = useState("");
  const [sort, setSort] = useState("occurrence_desc");
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const result = await getIncidents();
      if (!active) return;
      if (result.data.incidents.length === 0) {
        setData(demoIncidents);
        setUsingDemo(true);
      } else {
        setData(result.data);
        setUsingDemo(Boolean(result.usedFallback));
      }
      setError(result.error);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => (data ? toIncidentRows(data) : []), [data]);
  const services = useMemo(
    () => Array.from(new Set(rows.flatMap((row) => row.service.split(", ")))).sort(),
    [rows]
  );

  const filteredRows = useMemo(() => {
    let filtered = rows;
    if (search) {
      const query = search.toLowerCase();
      filtered = filtered.filter(
        (row) =>
          row.error_pattern.toLowerCase().includes(query) ||
          row.service.toLowerCase().includes(query) ||
          String(row.incident_id).includes(query)
      );
    }
    if (service) {
      filtered = filtered.filter((row) => row.service.includes(service));
    }
    if (severity) {
      filtered = filtered.filter((row) => row.severity.toLowerCase() === severity);
    }
    if (sort === "occurrence_desc") {
      filtered = [...filtered].sort((a, b) => b.occurrence_count - a.occurrence_count);
    }
    if (sort === "occurrence_asc") {
      filtered = [...filtered].sort((a, b) => a.occurrence_count - b.occurrence_count);
    }
    if (sort === "time_desc") {
      filtered = [...filtered].sort((a, b) => b.last_seen.localeCompare(a.last_seen));
    }
    if (sort === "time_asc") {
      filtered = [...filtered].sort((a, b) => a.last_seen.localeCompare(b.last_seen));
    }
    return filtered;
  }, [rows, search, service, severity, sort]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-display tracking-tight text-white">Incidents</h2>
        <p className="text-sm text-slate-400">Grouped incidents and clustered signals.</p>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      )}
      {usingDemo && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
          Showing demo incidents. Upload logs to replace with real data.
        </div>
      )}

      <IncidentFilters
        search={search}
        onSearch={setSearch}
        service={service}
        services={services}
        onServiceChange={setService}
        severity={severity}
        onSeverityChange={setSeverity}
        sort={sort}
        onSortChange={setSort}
      />

      {loading ? (
        <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-6 shadow-card animate-pulse">
          <div className="h-4 w-32 rounded bg-white/10"></div>
          <div className="mt-4 space-y-3">
            <div className="h-10 rounded bg-white/5"></div>
            <div className="h-10 rounded bg-white/5"></div>
            <div className="h-10 rounded bg-white/5"></div>
          </div>
        </div>
      ) : (
        <IncidentTable incidents={filteredRows} onSelect={(row) => navigate(`/incidents/${row.incident_id}`)} />
      )}
    </div>
  );
}
