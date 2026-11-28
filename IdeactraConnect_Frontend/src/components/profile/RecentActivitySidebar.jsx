import React from 'react';
import { Heart, MessageCircle, Eye, UserPlus } from 'lucide-react';
import { sidebarRecentActivity } from '../../data/profileSidebarData';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const typeIcons = {
  like: Heart,
  comment: MessageCircle,
  visit: Eye,
  connection: UserPlus,
};

export default function RecentActivitySidebar() {
  const { isDark } = useApp();

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const emptyBoxClass = isDark ? 'border-gray-700 bg-gray-800/60 text-gray-400' : 'border-slate-200 bg-slate-50 text-slate-700';
  const itemCardClass = isDark 
    ? 'border-gray-700 bg-gray-800/60 hover:bg-gray-800 hover:border-gray-600' 
    : 'border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-white';
  const iconSpanClass = isDark 
    ? 'bg-gray-800 border-gray-700 text-cyan-400' 
    : 'bg-white border-slate-200 text-cyan-600';
  const titleClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const timeClass = isDark ? 'text-gray-400' : 'text-slate-600';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      <h3 className={`mb-4 text-lg font-semibold ${headingClass}`}>Recent Activity</h3>

      {sidebarRecentActivity.length === 0 ? (
        <p className={`rounded-[12px] border border-dashed p-4 text-center text-sm ${emptyBoxClass}`}>
          No recent activity yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {sidebarRecentActivity.map((item) => {
            const Icon = typeIcons[item.type] || Eye;
            return (
              <li
                key={item.title}
                className={`flex gap-3 rounded-[12px] border p-3 transition ${itemCardClass}`}
              >
                <span className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border ${iconSpanClass}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className={`text-sm font-medium leading-snug ${titleClass}`}>{item.title}</p>
                  <p className={`mt-1 text-xs font-medium ${timeClass}`}>{item.time}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}