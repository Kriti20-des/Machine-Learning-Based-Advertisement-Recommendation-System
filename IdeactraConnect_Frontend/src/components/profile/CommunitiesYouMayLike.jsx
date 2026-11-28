import React from 'react';
import { Users } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const communities = [
  { name: 'Design Community', members: '24.5k members', logo: 'DC' },
  { name: 'Product Makers', members: '18.3k members', logo: 'PM' },
  { name: 'Tech Leaders', members: '31.2k members', logo: 'TL' },
];

export default function CommunitiesYouMayLike() {
  const { isDark } = useApp();

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const itemHoverClass = isDark ? 'hover:bg-gray-800/80 text-gray-200' : 'hover:bg-slate-50 text-slate-900';
  const nameClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const memberClass = isDark ? 'text-gray-400' : 'text-slate-700';
  const logoBgClass = isDark ? 'bg-gray-800 text-gray-200 border border-gray-700' : 'bg-slate-900 text-white';
  const btnClass = isDark ? 'bg-gray-800 text-gray-200 hover:bg-gray-700 border border-gray-700' : 'bg-slate-900 text-white hover:bg-slate-800';

  return (
    <div className={`rounded-[32px] border shadow-md p-6 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-lg font-semibold mb-4 ${headingClass}`}>Communities You May Like</h3>

      <div className="space-y-3">
        {communities.map((community) => (
          <div
            key={community.name}
            className={`flex items-center justify-between gap-2 rounded-[12px] p-3 transition ${itemHoverClass}`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${logoBgClass}`}>
                {community.logo}
              </div>
              <div className="min-w-0 flex-1">
                <p className={`text-sm font-semibold truncate ${nameClass}`}>{community.name}</p>
                <div className={`mt-0.5 flex items-center gap-1 text-xs font-medium ${memberClass}`}>
                  <Users className="h-3 w-3 flex-shrink-0" />
                  <span className="truncate">{community.members}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              className={`px-3 py-1 rounded-[8px] font-semibold text-xs transition whitespace-nowrap flex-shrink-0 ${btnClass}`}
            >
              Join
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}