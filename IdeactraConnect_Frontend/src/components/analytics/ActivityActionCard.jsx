export default function ActivityActionCard({ title, description, icon: Icon }) {
  return (
    <button
      type="button"
      className="group w-full rounded-[20px] border border-slate-200 bg-slate-50 p-5 text-left transition hover:border-slate-300 hover:bg-slate-100/80 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[16px] border border-slate-200 bg-white transition group-hover:bg-slate-50">
          <Icon className="h-5 w-5 text-slate-800" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-[#0f172a]">{title}</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-800">{description}</p>
        </div>
      </div>
    </button>
  );
}
