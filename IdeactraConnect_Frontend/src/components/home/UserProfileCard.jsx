import { Eye, Users, Heart, ArrowRight, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { resolveMediaUrl } from '../../services/api';
import { useApp } from '../../context/AppContext';

export default function UserProfileCard() {
  const navigate = useNavigate();

  // Read user identity and global stats from AuthContext, plus theme & app profile details
  const { user, logout, profileStats } = useAuth();
  const { isDark, profileData } = useApp();

  // Dynamic Verification Badge check
  const verificationStatus =
    user?.verification_status ||
    profileData?.verificationStatus ||
    profileData?.verification_status ||
    "";
  const isVerified = verificationStatus.includes("Verified");
  const isPremiumVerified = verificationStatus.includes("Premium");

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.full_name || profileData?.name || profileData?.full_name || 'Loading…';

  const initials = displayName
    ? displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // Exact synchronized tokens matching JobsPage and SettingsPage standards
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-200';
  const avatarBorderClass = isDark ? 'border-[#1b1f23] bg-[#1b1f23]' : 'border-white bg-white';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const statTextClass = isDark ? 'text-gray-300' : 'text-slate-600';
  const viewProfileBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';
  const logoutBtnClass = isDark
    ? 'border-gray-700 text-gray-300 hover:bg-rose-950/40 hover:text-rose-400 hover:border-rose-900'
    : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-red-600 hover:border-red-200';

  return (
    <div className={`rounded-[28px] border shadow-sm overflow-hidden transition-colors duration-200 ${cardBgClass}`}>
      {/* Header Background */}
      <div className={`h-24 ${isDark ? 'bg-gradient-to-r from-gray-800 to-gray-700' : 'bg-gradient-to-r from-[#0B1736] to-slate-800'}`} />

      {/* Profile Content */}
      <div className="px-6 pb-6">
        {/* Profile Photo */}
        <div className="flex flex-col items-center -mt-10 mb-6">
          {user?.profile_picture ? (
            <div className={`h-20 w-20 rounded-full border-4 shadow-md overflow-hidden ${avatarBorderClass}`}>
              <img
                src={resolveMediaUrl(user.profile_picture)}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className={`h-20 w-20 rounded-full border-4 shadow-md bg-[#0B1736] flex items-center justify-center ${avatarBorderClass}`}>
              <span className="text-white font-bold text-xl">{initials}</span>
            </div>
          )}
        </div>

        {/* Name, Verified Badge & Info */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <h3 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {displayName}
            </h3>

            {/* Verification Badge */}
            {isVerified && (
              <div className="inline-flex items-center justify-center select-none group relative cursor-help" title={verificationStatus}>
                <svg 
                  className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                    isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"
                  }`} 
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover:block bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md z-20 whitespace-nowrap">
                  {isPremiumVerified ? "★ Premium Verified" : "Verified Professional"}
                </span>
              </div>
            )}
          </div>
          <p className={`text-sm mt-1 truncate ${subTextClass}`}>{user?.email || profileData?.email || ''}</p>
        </div>

        {/* Stats — using AuthContext.profileStats */}
        <div className={`grid grid-cols-3 gap-3 mb-6 pt-6 border-t ${borderDividerClass}`}>
          <div className="text-center">
            <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {profileStats?.profile_views ?? 0}
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 font-semibold ${statTextClass}`}>
              <Eye className="h-3 w-3" /> Views
            </p>
          </div>
          <div className="text-center">
            <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {profileStats?.connections_count ?? 0}
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 font-semibold ${statTextClass}`}>
              <Users className="h-3 w-3" /> Connections
            </p>
          </div>
          <div className="text-center">
            <p className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {profileStats?.followers_count ?? 0}
            </p>
            <p className={`text-xs flex items-center justify-center gap-1 mt-1 font-semibold ${statTextClass}`}>
              <Heart className="h-3 w-3" /> Followers
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className={`w-full flex items-center justify-center gap-2 rounded-[14px] py-3 text-sm font-bold transition shadow-sm ${viewProfileBtnClass}`}
          >
            <span>View Profile</span>
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className={`w-full flex items-center justify-center gap-2 rounded-[14px] border py-2.5 text-sm font-bold transition ${logoutBtnClass}`}
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}