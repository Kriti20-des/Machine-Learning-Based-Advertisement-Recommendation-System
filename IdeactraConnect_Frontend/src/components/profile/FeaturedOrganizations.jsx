import { useState } from 'react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const organizations = [
  { name: 'TechCorp', industry: 'Enterprise Technology' },
  { name: 'Design Inc', industry: 'Creative & Brand Studio' },
  { name: 'StartupHub', industry: 'Venture & Innovation' },
];

export default function FeaturedOrganizations() {
  const { isDark } = useApp();
  const [followed, setFollowed] = useState({});

  const handleToggle = (name) => {
    setFollowed(prev => ({
      ...prev,
      [name]: !prev[name]
    }));
  };

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const itemHoverClass = isDark ? 'hover:bg-gray-800/80 text-gray-200' : 'hover:bg-slate-50 text-slate-900';
  const nameClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const industryClass = isDark ? 'text-gray-400' : 'text-slate-700';
  const logoBgClass = isDark ? 'from-gray-800 to-gray-900 border border-gray-700' : 'from-slate-800 to-slate-900';

  return (
    <div className={`rounded-[32px] border shadow-md p-6 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-lg font-semibold mb-4 ${headingClass}`}>Featured Organizations</h3>

      <div className="space-y-3">
        {organizations.map((org) => {
          const isOrgFollowed = followed[org.name];
          const btnClass = isOrgFollowed
            ? (isDark 
                ? 'bg-gray-800 text-gray-300 hover:bg-rose-950/40 hover:text-rose-400 border border-gray-700' 
                : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600')
            : (isDark 
                ? 'bg-gray-800 text-gray-100 hover:bg-gray-700 border border-gray-700' 
                : 'bg-slate-900 text-white hover:bg-slate-800');

          return (
            <div
              key={org.name}
              className={`flex items-center justify-between gap-2 rounded-[12px] p-3 transition ${itemHoverClass}`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br text-xs font-semibold text-white ${logoBgClass}`}>
                  {org.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-sm font-semibold truncate ${nameClass}`}>{org.name}</p>
                  <p className={`text-xs font-medium truncate ${industryClass}`}>{org.industry}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle(org.name)}
                className={`px-3 py-1 rounded-[8px] font-semibold text-xs transition whitespace-nowrap flex-shrink-0 ${btnClass}`}
              >
                {isOrgFollowed ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}