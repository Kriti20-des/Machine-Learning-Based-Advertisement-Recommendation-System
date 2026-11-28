export default function RecentActivityList({ items }) {
  return (
    <div className="space-y-0">
      {items.map((item, index) => {
        const Icon = item.icon;
        const isLast = index === items.length - 1;

        return (
          <div key={`${item.title}-${index}`} className="relative flex gap-4 pb-6 last:pb-0">
            {!isLast && (
              <span
                className="absolute left-[19px] top-10 bottom-0 w-px bg-slate-200"
                aria-hidden="true"
              />
            )}
            <div className="relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white">
              <Icon className="h-4 w-4 text-slate-800" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 rounded-[16px] border border-slate-200 bg-slate-50 px-4 py-3 transition hover:border-slate-300 hover:bg-slate-100/60">
              <p className="font-medium text-[#0f172a]">{item.title}</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{item.time}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
