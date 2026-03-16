type RootCauseCardProps = {
  loading: boolean;
  rootCause?: string;
  recommendation?: string;
  error?: string;
};

export default function RootCauseCard({ loading, rootCause, recommendation, error }: RootCauseCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-ink-800/80 to-ink-700/40 p-6 shadow-card">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">AI Root Cause</div>
          <h3 className="mt-2 text-xl font-display tracking-tight text-white">Analysis Summary</h3>
        </div>
        {loading && (
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          {error}
        </div>
      )}

      {!loading && rootCause && (
        <div className="mt-5 grid gap-4 text-sm text-slate-200 md:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Likely root cause</div>
            <p className="mt-3 text-base text-white">{rootCause}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Supporting evidence</div>
            <p className="mt-3 text-sm text-slate-300">
              Clustered log signals show repeated failures around the same service and time window.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="text-[11px] uppercase tracking-[0.2em] text-slate-400">Recommended next steps</div>
            <p className="mt-3 text-sm text-slate-200">{recommendation}</p>
          </div>
        </div>
      )}

      {!loading && !rootCause && !error && (
        <div className="mt-4 text-sm text-slate-400">Run the analysis to see a root cause summary.</div>
      )}
    </div>
  );
}
