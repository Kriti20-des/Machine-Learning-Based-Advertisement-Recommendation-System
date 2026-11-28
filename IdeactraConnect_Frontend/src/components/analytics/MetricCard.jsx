export default function MetricCard({ label, value, change, detail, icon: Icon, trend = 'up' }) {
  const changeColor =
    trend === 'down' ? 'text-red-700' : trend === 'neutral' ? 'text-slate-700' : 'text-emerald-700';

  return (
    <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-5 transition hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-800">{label}</p>
          <p className="mt-3 text-2xl font-bold text-[#0f172a] sm:text-3xl">{value}</p>
          {change && (
            <p className={`mt-2 text-sm font-semibold ${changeColor}`}>{change}</p>
          )}
          {detail && !change && (
            <p className="mt-2 text-sm font-medium text-slate-700">{detail}</p>
          )}
          {detail && change && (
            <p className="mt-1 text-sm font-medium text-slate-700">{detail}</p>
          )}
        </div>
        {Icon && (
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-[14px] border border-slate-200 bg-white">
            <Icon className="h-5 w-5 text-slate-800" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
}
