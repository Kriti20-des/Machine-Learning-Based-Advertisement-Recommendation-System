import { useState } from 'react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const trendingCreators = [
  { name: 'David Kim', category: 'Design & Visual Storytelling' },
  { name: 'Sophie Brown', category: 'Product Strategy' },
  { name: 'Marcus Johnson', category: 'Full-Stack Development' },
  { name: 'Elena Garcia', category: 'Growth & Community' },
];

export default function TrendingCreators() {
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
  const categoryClass = isDark ? 'text-gray-400' : 'text-slate-700';
  const avatarBgClass = isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-200 border-slate-200';

  return (
    <div className={`rounded-[32px] border shadow-md p-6 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`text-lg font-semibold mb-4 ${headingClass}`}>Trending Creators</h3>

      <div className="space-y-3">
        {trendingCreators.map((creator) => {
          const isCreatorFollowed = followed[creator.name];
          const btnClass = isCreatorFollowed
            ? (isDark 
                ? 'bg-gray-800 text-gray-300 hover:bg-rose-950/40 hover:text-rose-400 border border-gray-700' 
                : 'bg-slate-100 text-slate-700 hover:bg-rose-50 hover:text-rose-600')
            : (isDark 
                ? 'bg-gray-800 text-gray-100 hover:bg-gray-700 border border-gray-700' 
                : 'bg-slate-900 text-white hover:bg-slate-800');

          return (
            <div
              key={creator.name}
              className={`flex items-center justify-between gap-2 rounded-[12px] p-3 transition ${itemHoverClass}`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={`h-10 w-10 rounded-full border flex-shrink-0 ${avatarBgClass}`} />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold truncate ${nameClass}`}>{creator.name}</p>
                  <p className={`text-xs font-medium truncate ${categoryClass}`}>{creator.category}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggle(creator.name)}
                className={`px-3 py-1 rounded-[8px] font-semibold text-xs transition whitespace-nowrap flex-shrink-0 ${btnClass}`}
              >
                {isCreatorFollowed ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}