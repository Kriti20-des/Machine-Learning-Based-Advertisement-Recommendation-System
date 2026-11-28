import React from 'react';
import { UserPlus } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { suggestedConnections } from '../../data/profileSidebarData';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function SuggestedConnections() {
  const { isDark } = useApp();

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const itemRowClass = isDark ? 'hover:bg-gray-800/80 text-gray-200' : 'hover:bg-slate-50 text-slate-900';
  const nameClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const roleClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const mutualClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const connectBtnClass = isDark 
    ? 'bg-gray-800 hover:bg-gray-700 text-gray-100 border border-gray-700' 
    : 'bg-slate-900 hover:bg-slate-800 text-white';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      <h3 className={`mb-4 text-lg font-semibold ${headingClass}`}>Suggested Connections</h3>

      <div className="space-y-3">
        {suggestedConnections.map((person) => (
          <div
            key={person.name}
            className={`flex items-center justify-between gap-2 rounded-[12px] p-3 transition ${itemRowClass}`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <ProfileAvatar name={person.name} className="h-10 w-10" />
              <div className="min-w-0">
                <p className={`truncate text-sm font-semibold ${nameClass}`}>{person.name}</p>
                <p className={`truncate text-xs font-medium ${roleClass}`}>{person.role}</p>
                <p className={`text-xs ${mutualClass}`}>{person.mutual} mutual connections</p>
              </div>
            </div>
            <button
              type="button"
              className={`inline-flex flex-shrink-0 items-center gap-1 rounded-[8px] px-3 py-1 text-xs font-semibold transition hover:shadow-sm cursor-pointer ${connectBtnClass}`}
            >
              <UserPlus className="h-3 w-3" aria-hidden="true" />
              Connect
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}