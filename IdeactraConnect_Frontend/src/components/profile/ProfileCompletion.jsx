import React from 'react';
import { CheckCircle2, Circle } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function ProfileCompletion({ profile }) {
  const { isDark } = useApp();
  const { user } = useAuth();

  // Robust verification status check combining props, local, and global context
  const verificationStatus = 
    profile?.verificationStatus || 
    profile?.verification_status || 
    user?.verificationStatus || 
    user?.verification_status || 
    '';

  const normalizedStatus = String(verificationStatus).toLowerCase();
  const isVerified = normalizedStatus.includes("verified") || normalizedStatus.includes("premium") || normalizedStatus.includes("executive");

  // Checklist items
  const checks = [
    {
      id: 'photo',
      label: 'Profile Picture',
      completed: !!(profile?.profile_picture || profile?.profile_image)
    },
    {
      id: 'headline',
      label: 'Headline',
      completed: !!profile?.headline
    },
    {
      id: 'about',
      label: 'About Section',
      completed: !!(profile?.bio || profile?.about)
    },
    {
      id: 'verification',
      label: 'Verified Identity Tier',
      completed: isVerified
    },
    {
      id: 'skills',
      label: 'Skills Added',
      completed: !!(profile?.skills && profile.skills.length > 0)
    },
    {
      id: 'projects',
      label: 'Projects Added',
      completed: !!(profile?.projects && profile.projects.length > 0)
    },
    {
      id: 'experience',
      label: 'Work Experience',
      completed: !!(profile?.experience && profile.experience.length > 0)
    }
  ];

  const completedCount = checks.filter(c => c.completed).length;
  const percentage = Math.round((completedCount / checks.length) * 100);

  // Determine profile strength text
  let strength = 'Beginner';
  let strengthColor = isDark ? 'text-gray-400' : 'text-slate-500';
  let barColor = isDark ? 'bg-gray-600' : 'bg-slate-300';
  
  if (percentage >= 100) {
    strength = 'All-Star';
    strengthColor = 'text-cyan-400 font-bold';
    barColor = 'bg-cyan-500';
  } else if (percentage >= 60) {
    strength = 'Intermediate';
    strengthColor = 'text-blue-500 font-bold';
    barColor = 'bg-blue-500';
  } else if (percentage >= 30) {
    strength = 'Advanced Beginner';
    strengthColor = 'text-indigo-400 font-semibold';
    barColor = 'bg-indigo-500';
  }

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const trackBgClass = isDark ? 'bg-gray-800' : 'bg-slate-100';
  const borderTopClass = isDark ? 'border-gray-700/80' : 'border-slate-100';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-bold">Profile Strength: <span className={strengthColor}>{strength}</span></h3>
          <p className={`text-[11px] font-semibold mt-0.5 ${subTextClass}`}>Complete steps to stand out to recruiters</p>
        </div>
        <span className="text-lg font-bold">{percentage}%</span>
      </div>

      {/* Progress Bar */}
      <div className={`h-2.5 w-full rounded-full overflow-hidden mb-5 ${trackBgClass}`}>
        <div
          className={`h-full transition-all duration-500 ease-out rounded-full ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Checklist */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-1 gap-3 pt-3 border-t ${borderTopClass}`}>
        {checks.map((check) => (
          <div key={check.id} className="flex items-center gap-2.5">
            {check.completed ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-blue-500 shrink-0" />
            ) : (
              <Circle className={`h-4.5 w-4.5 shrink-0 ${isDark ? 'text-gray-600' : 'text-slate-300'}`} />
            )}
            <span className={`text-xs font-semibold ${
              check.completed 
                ? (isDark ? 'text-gray-300 line-through decoration-gray-600' : 'text-slate-800 line-through decoration-slate-300') 
                : subTextClass
            }`}>
              {check.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}