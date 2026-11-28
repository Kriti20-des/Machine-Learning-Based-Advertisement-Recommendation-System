import React from 'react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

function SkillBadge({ label, active = false }) {
  const { isDark } = useApp();

  // Dynamic Theme Styling Classes
  const activeClass = isDark
    ? 'border-cyan-500/50 bg-cyan-950/50 text-cyan-400'
    : 'border-cyan-400 bg-cyan-50 text-cyan-700';

  const defaultClass = isDark
    ? 'border-gray-700 bg-gray-800 text-gray-300'
    : 'border-slate-200 bg-slate-100 text-slate-700';

  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium transition duration-150 ${
      active ? activeClass : defaultClass
    }`}>
      {label}
    </span>
  );
}

export default SkillBadge;