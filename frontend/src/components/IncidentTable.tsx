import { IncidentRow } from "../types/incident";

type IncidentTableProps = {
  incidents: IncidentRow[];
  onSelect: (incident: IncidentRow) => void;
};

export default function IncidentTable({ incidents, onSelect }: IncidentTableProps) {
  if (incidents.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-8 text-center text-sm text-slate-400">
        No incidents found yet. Upload logs to start analysis.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-800/60">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-[11px] uppercase tracking-[0.2em] text-slate-400">
          <tr>
            <th className="px-4 py-3">Incident</th>
            <th className="px-4 py-3">Service</th>
            <th className="px-4 py-3">Error Pattern</th>
            <th className="px-4 py-3">Occurrences</th>
            <th className="px-4 py-3">Severity</th>
            <th className="px-4 py-3">First Seen</th>
            <th className="px-4 py-3">Last Seen</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {incidents.map((incident) => (
            <tr
              key={incident.incident_id}
              className="table-row-hover cursor-pointer"
              onClick={() => onSelect(incident)}
            >
              <td className="px-4 py-3 font-semibold text-white">#{incident.incident_id}</td>
              <td className="px-4 py-3 text-slate-200">{incident.service}</td>
              <td className="px-4 py-3 text-slate-300">{incident.error_pattern}</td>
              <td className="px-4 py-3 text-slate-200">{incident.occurrence_count}</td>
              <td className="px-4 py-3">
                <span className={`rounded-full border border-white/10 px-2 py-1 text-xs ${incident.severityClass}`}>
                  {incident.severity}
                </span>
              </td>
              <td className="px-4 py-3 text-slate-400">{incident.first_seen}</td>
              <td className="px-4 py-3 text-slate-400">{incident.last_seen}</td>
              <td className="px-4 py-3 text-slate-300">{incident.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
