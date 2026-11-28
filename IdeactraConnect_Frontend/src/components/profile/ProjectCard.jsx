import React from 'react';
import { ArrowRight } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../context/AppContext';

function ProjectCard({ title, description, tags = [], accent = 'from-slate-800 to-slate-900' }) {
  const { isDark } = useApp();

  // Dynamic Theme Styling
  const cardBgClass = isDark
    ? 'bg-[#1b1f23]/90 border-gray-700/70 text-white shadow-none hover:shadow-gray-800/50'
    : 'bg-white/90 border-white/70 text-slate-900 shadow-soft hover:shadow-glow';

  const tagBgClass = isDark
    ? 'bg-gray-800 text-gray-200 border border-gray-700'
    : 'bg-slate-100 text-slate-700';

  return (
    <article className={`group overflow-hidden rounded-[28px] border transition-all duration-200 ${cardBgClass}`}>
      <div className={`h-44 bg-gradient-to-br ${accent} p-5`}>
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between text-sm text-white/80">
            <span className="rounded-full bg-white/15 px-3 py-1 backdrop-blur text-xs font-semibold text-white">
              Featured
            </span>
            <ArrowRight className="h-5 w-5 text-white transition-transform duration-200 group-hover:translate-x-1" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-white tracking-tight">{title}</h3>
            <p className="max-w-[85%] text-sm text-white/85 line-clamp-2 leading-snug">{description}</p>
          </div>
        </div>
      </div>

      <div className="space-y-3 px-5 py-5">
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className={`rounded-full px-3 py-1 text-xs font-semibold ${tagBgClass}`}>
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

export default ProjectCard;