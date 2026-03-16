type IncidentFiltersProps = {
  search: string;
  onSearch: (value: string) => void;
  service: string;
  services: string[];
  onServiceChange: (value: string) => void;
  severity: string;
  onSeverityChange: (value: string) => void;
  sort: string;
  onSortChange: (value: string) => void;
};

export default function IncidentFilters({
  search,
  onSearch,
  service,
  services,
  onServiceChange,
  severity,
  onSeverityChange,
  sort,
  onSortChange
}: IncidentFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3 rounded-2xl border border-white/10 bg-ink-800/60 p-3">
      <input
        value={search}
        onChange={(event) => onSearch(event.target.value)}
        placeholder="Search incident or error"
        className="min-w-[200px] flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-slate-500"
      />
      <select
        value={service}
        onChange={(event) => onServiceChange(event.target.value)}
        className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
      >
        <option value="">All services</option>
        {services.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <select
        value={severity}
        onChange={(event) => onSeverityChange(event.target.value)}
        className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
      >
        <option value="">All severity</option>
        <option value="critical">Critical</option>
        <option value="warning">Warning</option>
        <option value="info">Info</option>
      </select>
      <select
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
        className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
      >
        <option value="occurrence_desc">Occurrence ↓</option>
        <option value="occurrence_asc">Occurrence ↑</option>
        <option value="time_desc">Newest</option>
        <option value="time_asc">Oldest</option>
      </select>
    </div>
  );
}
