import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip
} from "recharts";
import IncidentDetailCard from "../components/IncidentDetailCard";
import RootCauseCard from "../components/RootCauseCard";
import { demoIncidents, getIncidents, getRootCause } from "../services/api";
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

const buildTimeline = (start: string, count: number) => {
  const normalized = start.includes("T") ? start : start.replace(" ", "T");
  const parsed = new Date(normalized).getTime();
  const base = Number.isNaN(parsed) ? Date.now() : parsed;
  return Array.from({ length: 6 }).map((_, index) => {
    const time = new Date(base + index * 60000).toISOString().slice(11, 16);
    const value = Math.max(1, Math.round(count / 6 + Math.random() * 3));
    return { time, value };
  });
};

export default function IncidentDetails() {
  const { incidentId } = useParams();
  const [data, setData] = useState<IncidentsResponse | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | undefined>();
  const [rootCause, setRootCause] = useState<string | undefined>();
  const [recommendation, setRecommendation] = useState<string | undefined>();
  const [usingDemo, setUsingDemo] = useState(false);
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
  const incident = rows.find((row) => row.incident_id === Number(incidentId));

  const timelineData = useMemo(() => {
    if (!incident) return [];
    return buildTimeline(incident.first_seen, incident.occurrence_count);
  }, [incident]);

  const components = useMemo(() => {
    if (!incident) return [];
    return [incident.service, "database", "cache", "network"].map((item) => item.toUpperCase());
  }, [incident]);

  const samples = useMemo(() => {
    if (!incident) return [];
    return [
      `${incident.first_seen} service=${incident.service} level=ERROR message="${incident.error_pattern}"`,
      `${incident.last_seen} service=${incident.service} level=ERROR message="${incident.error_pattern}"`,
      `${incident.last_seen} service=${incident.service} level=WARN message="retrying connection"`
    ];
  }, [incident]);

  const handleAnalyze = async () => {
    if (!incident) return;
    setAnalysisLoading(true);
    setAnalysisError(undefined);
    const result = await getRootCause(incident.incident_id);
    setAnalysisLoading(false);
    setRootCause(result.data.likely_root_cause);
    setRecommendation(result.data.recommended_next_step);
    setAnalysisError(result.error);
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-6 text-sm text-slate-400">
        Loading incident details...
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-6 text-sm text-slate-400">
          Incident not found. Try selecting another incident.
        </div>
        <button
          type="button"
          onClick={() => navigate("/incidents")}
          className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-wide text-slate-300"
        >
          Back to incidents
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      )}
      {usingDemo && (
        <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-sm text-cyan-100">
          Demo incident data loaded. Upload logs for live analysis.
        </div>
      )}

      <IncidentDetailCard incident={incident} components={components} samples={samples} />

      <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Incident timeline</div>
            <div className="mt-2 text-lg font-display tracking-tight text-white">Frequency over time</div>
          </div>
          <div className={`text-xs uppercase tracking-widest ${incident.severityClass}`}>
            {incident.severity}
          </div>
        </div>
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timelineData}>
              <XAxis dataKey="time" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip contentStyle={{ background: "#111827", border: "1px solid #1f2937" }} />
              <Line type="monotone" dataKey="value" stroke="#3bb9cf" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm text-slate-300">AI root cause analysis</div>
          <div className="text-xs text-slate-500">
            Generates an explanation using clustered incident logs.
          </div>
        </div>
        <button
          type="button"
          onClick={handleAnalyze}
          className="rounded-full bg-slateblue-600 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-white"
        >
          Generate analysis
        </button>
      </div>

      <RootCauseCard
        loading={analysisLoading}
        rootCause={rootCause}
        recommendation={recommendation}
        error={analysisError}
      />
    </div>
  );
}
