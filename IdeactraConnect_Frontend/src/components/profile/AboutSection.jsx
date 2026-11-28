import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';

export default function AboutSection({ profile }) {
  const { isDark } = useApp();
  const { user } = useAuth();

  const displayBio = profile?.bio || '';

  // Robust verification status check combining profile props and global auth user state
  const verificationStatus = 
    profile?.verificationStatus || 
    profile?.verification_status || 
    user?.verificationStatus || 
    user?.verification_status || 
    '';

  const normalizedStatus = String(verificationStatus).toLowerCase();
  const isVerified = normalizedStatus.includes("verified") || normalizedStatus.includes("premium") || normalizedStatus.includes("executive");
  const isPremiumVerified = normalizedStatus.includes("premium") || normalizedStatus.includes("executive") || normalizedStatus.includes("star");

  // Dynamic Theme Styling
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subHeadingClass = isDark ? 'text-gray-400' : 'text-slate-700';
  const textClass = isDark ? 'text-gray-200' : 'text-slate-800';
  const chipBgClass = isDark 
    ? 'bg-gray-800 border-gray-700 text-gray-200 hover:border-gray-500 hover:bg-gray-700' 
    : 'bg-slate-50 border-slate-200 text-[#0f172a] hover:border-[#0f172a] hover:bg-white';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md sm:p-8 transition-colors duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <h3 className={`text-2xl font-semibold ${headingClass}`}>About</h3>
        
        {/* Verification Status Tag */}
        {isVerified && (
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-500/20 bg-blue-500/10 text-blue-500 text-xs font-bold">
            <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
              <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
            <span>{isPremiumVerified ? "★ Premium Executive" : "Verified Identity"}</span>
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div>
          <h4 className={`mb-2 text-sm font-semibold uppercase tracking-[0.08em] ${subHeadingClass}`}>Bio</h4>
          {displayBio ? (
            <p className={`text-lg leading-relaxed break-words ${textClass}`}>{displayBio}</p>
          ) : (
            <p className="text-base italic text-slate-400">Add bio</p>
          )}
        </div>

        {profile?.skills && profile.skills.length > 0 && (
          <div>
            <h4 className={`mb-3 text-sm font-semibold uppercase tracking-[0.08em] ${subHeadingClass}`}>Skills</h4>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill.id || skill.name}
                  className={`rounded-full border px-4 py-1.5 text-sm font-medium transition cursor-default ${chipBgClass}`}
                >
                  {skill.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}