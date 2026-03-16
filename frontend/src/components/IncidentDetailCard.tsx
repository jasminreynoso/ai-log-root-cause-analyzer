import { IncidentRow } from "../types/incident";

type IncidentDetailCardProps = {
  incident: IncidentRow;
  components: string[];
  samples: string[];
};

export default function IncidentDetailCard({ incident, components, samples }: IncidentDetailCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">
            Incident #{incident.incident_id}
          </div>
          <h2 className="mt-2 text-2xl font-display tracking-tight text-white">{incident.service}</h2>
          <p className="mt-2 text-sm text-slate-300">{incident.error_pattern}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
          <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Occurrences</div>
          <div className="mt-1 text-xl font-display tracking-tight text-white">{incident.occurrence_count}</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Affected Components</div>
          <ul className="mt-3 space-y-2 text-sm text-slate-200">
            {components.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-4">
          <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Sample Raw Logs</div>
          <div className="mt-3 space-y-2 text-xs text-slate-300">
            {samples.map((line, index) => (
              <div key={`${line}-${index}`} className="rounded bg-black/30 p-2">
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
