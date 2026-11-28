import React from 'react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

function ProfileCard({ title, subtitle, children }) {
  const { isDark } = useApp();

  // Dynamic Theme Classes
  const cardBgClass = isDark 
    ? 'bg-[#1b1f23] border-gray-700 text-white shadow-none' 
    : 'bg-slate-50 border-slate-200 text-slate-900 shadow-sm';
  const titleClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const subtitleClass = isDark ? 'text-white' : 'text-slate-900';

  return (
    <div className={`rounded-[24px] border p-5 transition-colors duration-200 ${cardBgClass}`}>
      <div className="mb-4">
        <p className={`text-xs font-semibold uppercase tracking-[0.3em] ${titleClass}`}>{title}</p>
        <p className={`mt-2 text-base font-semibold ${subtitleClass}`}>{subtitle}</p>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

export default ProfileCard;