import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PenLine, BarChart3, Users, FolderKanban } from 'lucide-react';
import { quickActions } from '../../data/profileSidebarData';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const iconMap = {
  'Create Post': PenLine,
  'View Analytics': BarChart3,
  'Manage Network': Users,
  'Explore Projects': FolderKanban,
};

export default function QuickActions() {
  const navigate = useNavigate();
  const { isDark } = useApp();

  // Dynamic Theme Styling
  const cardBgClass = isDark
    ? 'bg-[#1b1f23] border-gray-700 text-white'
    : 'bg-white border-slate-200 text-slate-900';

  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';

  const btnBgClass = isDark
    ? 'bg-gray-800/60 border-gray-700/80 text-gray-200 hover:border-cyan-500 hover:bg-gray-800 hover:text-white'
    : 'bg-slate-50 border-slate-200 text-[#0f172a] hover:border-cyan-500 hover:bg-white hover:shadow-sm';

  const iconContainerClass = isDark
    ? 'bg-gray-900 border-gray-700 text-gray-300'
    : 'bg-white border-slate-200 text-slate-800';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      <h3 className={`mb-4 text-lg font-semibold ${headingClass}`}>Quick Actions</h3>

      <div className="grid grid-cols-1 gap-2">
        {quickActions.map((action) => {
          const Icon = iconMap[action.label] || PenLine;
          return (
            <button
              key={action.label}
              type="button"
              onClick={() => navigate(action.path)}
              className={`flex w-full items-center gap-3 rounded-[12px] border px-4 py-3 text-left text-sm font-semibold transition ${btnBgClass}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-[10px] border ${iconContainerClass}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              {action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}