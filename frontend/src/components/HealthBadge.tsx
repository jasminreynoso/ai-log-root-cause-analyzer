type HealthBadgeProps = {
  status: string;
};

const statusMap: Record<string, string> = {
  ok: "bg-emerald-500/20 text-emerald-200 border-emerald-500/40",
  unknown: "bg-amber-500/20 text-amber-200 border-amber-500/40"
};

export default function HealthBadge({ status }: HealthBadgeProps) {
  const style = statusMap[status] || statusMap.unknown;
  return (
    <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${style}`}>
      <span className="h-2 w-2 rounded-full bg-current"></span>
      <span className="uppercase tracking-wide">{status}</span>
    </div>
  );
}
