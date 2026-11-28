import React, { useState, useEffect } from 'react';
import { TrendingUp, Briefcase, Award, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function CareerInsights({ jobId }) {
  const { isDark } = useApp();
  const [insights, setInsights] = useState({
    matchScore: 88,
    missingSkills: ['Kubernetes', 'GraphQL', 'System Design'],
    recommendedRoles: ['Senior Full Stack Engineer', 'Backend Lead'],
    salaryEstimate: '$120k - $155k'
  });

  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const itemBgClass = isDark ? 'bg-gray-800/60 border border-gray-700 text-gray-200' : 'bg-slate-50 border border-slate-200 text-slate-800';

  return (
    <div className={`rounded-[28px] border shadow-sm p-6 space-y-4 transition-colors duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-blue-500" />
          AI Career Insights & Matching
        </h3>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20">
          ★ Premium Active
        </span>
      </div>

      <p className={`text-xs font-medium leading-relaxed ${subTextClass}`}>
        Based on your profile activity, skills, and industry standards, here is your career alignment analysis.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        <div className={`p-4 rounded-[20px] ${itemBgClass}`}>
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="h-4 w-4 text-emerald-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Top Role Matches</span>
          </div>
          <p className="text-xs font-semibold mt-1">{insights.recommendedRoles.join(', ')}</p>
          <p className={`text-[11px] mt-0.5 ${subTextClass}`}>Estimated Range: {insights.salaryEstimate}</p>
        </div>

        <div className={`p-4 rounded-[20px] ${itemBgClass}`}>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-4 w-4 text-amber-500" />
            <span className="text-xs font-bold uppercase tracking-wider">Skill Gap Analysis</span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            {insights.missingSkills.map((skill, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 border border-amber-500/20">
                + Add {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}