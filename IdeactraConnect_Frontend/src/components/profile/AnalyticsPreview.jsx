import React from 'react';
import { ArrowRight, Eye, Search, Heart, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function AnalyticsPreview() {
  const navigate = useNavigate();
  const { isDark } = useApp();

  const stats = [
    { label: 'Profile Views', value: '0', change: '0%', icon: Eye },
    { label: 'Search Appearances', value: '0', change: '0%', icon: Search },
    { label: 'Post Engagement', value: '0%', change: '0%', icon: Heart },
    { label: 'Weekly Growth', value: '0%', change: 'vs last week', icon: TrendingUp },
  ];

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const statBoxClass = isDark 
    ? 'bg-gray-800/60 border-gray-700 hover:border-gray-600' 
    : 'bg-slate-50 border-slate-200 hover:border-slate-300';
  const statLabelClass = isDark ? 'text-gray-400' : 'text-slate-800';
  const statValueClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const statChangeClass = isDark ? 'text-emerald-400' : 'text-emerald-700';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg sm:p-8 ${cardBgClass}`}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className={`text-2xl font-semibold ${headingClass}`}>Analytics Overview</h2>
        <button
          type="button"
          onClick={() => navigate('/analytics')}
          className="flex items-center gap-2 rounded-[12px] bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-slate-800 hover:shadow-md"
        >
          <span>View Full</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={`rounded-[20px] border p-6 transition hover:shadow-sm ${statBoxClass}`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className={`text-xs font-semibold uppercase tracking-[0.08em] ${statLabelClass}`}>
                  {stat.label}
                </p>
                <Icon className="h-5 w-5 flex-shrink-0 text-cyan-500" aria-hidden="true" />
              </div>
              <p className={`mt-3 text-3xl font-bold ${statValueClass}`}>{stat.value}</p>
              <p className={`mt-2 text-sm font-semibold ${statChangeClass}`}>{stat.change}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}