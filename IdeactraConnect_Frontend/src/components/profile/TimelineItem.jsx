import React from 'react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

function TimelineItem({ icon, role, company, description, duration, isLast }) {
  const { isDark } = useApp();

  // Dynamic Theme Styling Classes
  const lineClass = isDark ? 'bg-gray-700' : 'bg-slate-200';
  const iconContainerClass = isDark 
    ? 'bg-cyan-950/60 text-cyan-400 ring-gray-900 border border-cyan-800/40 shadow-none' 
    : 'bg-cyan-50 text-cyan-600 ring-white shadow-sm';
  const cardBgClass = isDark 
    ? 'bg-[#1b1f23] border-gray-700 text-white shadow-none' 
    : 'bg-white border-slate-200 text-slate-900 shadow-sm shadow-slate-200/50';
  const roleClass = isDark ? 'text-white' : 'text-slate-900';
  const companyClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const durationBadgeClass = isDark 
    ? 'bg-gray-800 text-gray-300 border border-gray-700' 
    : 'bg-slate-100 text-slate-600';
  const descClass = isDark ? 'text-gray-300' : 'text-slate-600';

  return (
    <div className="relative pl-8">
      {!isLast && <div className={`absolute left-0 top-1 h-full w-px ${lineClass}`}></div>}
      <div className="relative mb-10 flex items-start gap-4">
        <div className={`mt-1 flex h-10 w-10 items-center justify-center rounded-full shrink-0 ${iconContainerClass}`}>
          <span className="text-lg">{icon}</span>
        </div>
        <div className={`flex-1 rounded-[28px] border p-5 transition-colors duration-200 ${cardBgClass}`}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className={`text-lg font-semibold ${roleClass}`}>{role}</h3>
              <p className={`text-sm ${companyClass}`}>{company}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] ${durationBadgeClass}`}>
              {duration}
            </span>
          </div>
          <p className={`mt-4 text-sm leading-6 ${descClass}`}>{description}</p>
        </div>
      </div>
    </div>
  );
}

export default TimelineItem;