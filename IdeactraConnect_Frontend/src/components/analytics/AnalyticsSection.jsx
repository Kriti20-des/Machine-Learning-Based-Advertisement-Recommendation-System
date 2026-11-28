export default function AnalyticsSection({ title, children, className = '' }) {
  return (
    <section
      className={`rounded-[32px] border border-slate-200 bg-white p-6 shadow-md sm:p-8 ${className}`}
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="h-9 w-1 rounded-full bg-slate-900" aria-hidden="true" />
        <h2 className="text-xl font-semibold text-[#0f172a] sm:text-2xl">{title}</h2>
      </div>
      {children}
    </section>
  );
}
