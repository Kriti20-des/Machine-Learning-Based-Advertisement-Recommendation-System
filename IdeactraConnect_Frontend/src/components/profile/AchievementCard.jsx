import React from 'react';
import { useApp } from '../../context/AppContext';

function AchievementCard({ title, issuer, year }) {
  const { isDark } = useApp();

  // Dynamic Theme Classes
  const cardBgClass = isDark 
    ? 'bg-[#1b1f23] border-gray-700 text-white' 
    : 'bg-slate-50 border-slate-200 text-slate-900';
  const iconBgClass = isDark 
    ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-800/40' 
    : 'bg-cyan-50 text-cyan-700';
  const titleClass = isDark ? 'text-white' : 'text-slate-900';
  const issuerClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const yearBadgeClass = isDark 
    ? 'bg-gray-800 text-gray-200 border border-gray-700' 
    : 'bg-white text-slate-700';

  return (
    <div className={`flex items-center justify-between rounded-[28px] border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-soft ${cardBgClass}`}>
      <div className="flex items-center gap-4">
        <div className={`flex h-14 w-14 items-center justify-center rounded-3xl shadow-sm ${iconBgClass}`}>
          <span className="text-2xl">🏅</span>
        </div>
        <div>
          <h4 className={`text-base font-semibold ${titleClass}`}>{title}</h4>
          <p className={`text-sm ${issuerClass}`}>{issuer}</p>
        </div>
      </div>
      <div className={`rounded-full px-4 py-2 text-sm font-semibold shadow-sm ${yearBadgeClass}`}>
        {year}
      </div>
    </div>
  );
}

export default AchievementCard;