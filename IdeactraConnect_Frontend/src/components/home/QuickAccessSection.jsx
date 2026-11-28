import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, FolderOpen, Calendar, Users2 } from 'lucide-react';

import api from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function QuickAccessSection() {
  const navigate = useNavigate();
  const { isDark } = useApp();
  const [savedCount, setSavedCount] = useState(0);

  useEffect(() => {
    const fetchSavedPostsCount = async () => {
      try {
        const response = await api.get('/posts/saved');
        setSavedCount(Array.isArray(response.data) ? response.data.length : 0);
      } catch (err) {
        console.error('QuickAccessSection: Failed to fetch saved posts count:', err);
      }
    };

    fetchSavedPostsCount();
  }, []);

  const quickAccessItems = [
    { icon: Bookmark, label: 'Saved Posts', count: String(savedCount), onClick: () => navigate('/saved-posts') },
    { icon: FolderOpen, label: 'My Projects', count: '8', onClick: () => navigate('/projects') },
    { icon: Calendar, label: 'Events', count: '5', onClick: () => navigate('/events') }, // <-- Yahan update hua hai
    { icon: Users2, label: 'Communities', count: '12', onClick: () => {} },
  ];

  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-slate-900';
  const itemBtnClass = isDark
    ? 'bg-gray-800/60 hover:bg-gray-800 border border-gray-700 text-gray-200'
    : 'bg-slate-50 hover:bg-slate-100 text-slate-900';
  const iconClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const countBadgeClass = isDark ? 'bg-gray-700 text-gray-200 border border-gray-600' : 'bg-white text-slate-600 border border-slate-100';

  return (
    <div className={`rounded-[28px] border shadow-sm p-6 space-y-3 transition-colors duration-200 ${cardBgClass}`}>
      <h3 className={`font-semibold text-lg mb-4 ${headingClass}`}>Quick Access</h3>

      {quickAccessItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-[16px] transition text-left ${itemBtnClass}`}
          >
            <Icon className={`h-5 w-5 flex-shrink-0 ${iconClass}`} />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{item.label}</p>
            </div>
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${countBadgeClass}`}>{item.count}</span>
          </button>
        );
      })}
    </div>
  );
}