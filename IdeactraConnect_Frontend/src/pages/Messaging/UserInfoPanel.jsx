import React from 'react';
import { MapPin, Users, Ban, ShieldAlert, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAvatarUrl } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function UserInfoPanel({
  user,
  isFollowing,
  onToggleFollow,
  isBlocked,
  onToggleBlock
}) {
  const navigate = useNavigate();

  // Consume global app context safely
  const { isDark } = useApp();

  // Get initials for fallback avatar
  const initials = user.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const avatarBorderClass = isDark ? 'border-[#1b1f23] bg-[#1b1f23]' : 'border-white bg-white';
  const nameTextClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const detailTextClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-100';

  const viewProfileBtnClass = isDark
    ? 'bg-blue-600 hover:bg-blue-500 text-white'
    : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  const followBtnClass = isFollowing
    ? (isDark ? 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700' : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100')
    : (isDark ? 'border-blue-500 bg-transparent text-blue-400 hover:bg-blue-500/10' : 'border-[#0B1736] bg-white text-[#0B1736] hover:bg-slate-50');

  const blockBtnClass = isBlocked
    ? (isDark ? 'border-rose-800 bg-rose-950/40 text-rose-300 hover:bg-rose-900/50' : 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100')
    : (isDark ? 'border-transparent text-gray-400 hover:bg-gray-800 hover:text-rose-400' : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-rose-600');

  return (
    <div className={`flex h-full flex-col rounded-3xl border overflow-hidden shadow-sm transition-colors duration-200 ${cardBgClass}`}>
      {/* Mini Profile Header cover */}
      <div className="relative h-24 bg-gradient-to-r from-slate-900 to-[#0B1736] shrink-0" />

      {/* Avatar positioned outside scroll container to prevent top clipping */}
      <div className="flex flex-col items-center -mt-10 mb-2 z-10 shrink-0">
        {user.profile_picture ? (
          <img
            src={getAvatarUrl(user.profile_picture)}
            alt={user.full_name}
            className={`h-20 w-20 rounded-full border-4 object-cover shadow-md ${avatarBorderClass}`}
          />
        ) : (
          <div className={`h-20 w-20 rounded-full border-4 bg-gradient-to-br from-slate-900 to-[#0B1736] flex items-center justify-center shadow-md ${avatarBorderClass}`}>
            <span className="text-white font-bold text-xl">{initials}</span>
          </div>
        )}
      </div>

      {/* Profile Info Details scrollable */}
      <div className="flex-1 overflow-y-auto px-6 pb-6 pt-1 custom-scrollbar">
        {/* User Details */}
        <div className="text-center mb-6">
          <h4 className={`text-lg font-bold ${nameTextClass}`}>{user.full_name}</h4>
          <p className={`text-xs mt-0.5 ${subTextClass}`}>@{user.username}</p>
          <p className={`text-xs font-semibold mt-2 px-1 leading-relaxed ${detailTextClass}`}>
            {user.headline}
          </p>
        </div>

        <div className={`space-y-4 pt-4 border-t ${borderDividerClass}`}>
          {/* Location */}
          {user.location && (
            <div className={`flex items-center gap-3 ${detailTextClass}`}>
              <MapPin className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-400' : 'text-slate-400'}`} />
              <span className="text-xs font-medium truncate">{user.location}</span>
            </div>
          )}

          {/* Mutual Connections */}
          {user.mutualConnections !== undefined && (
            <div className={`flex items-center gap-3 ${detailTextClass}`}>
              <Users className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-400' : 'text-slate-400'}`} />
              <span className="text-xs font-medium">
                {user.mutualConnections} mutual connections
              </span>
            </div>
          )}
        </div>

        {/* Main Action Buttons */}
        <div className="mt-8 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/profile/${user.id}`)}
            className={`w-full flex items-center justify-center rounded-[14px] py-2.5 text-xs font-semibold transition hover:shadow-sm ${viewProfileBtnClass}`}
          >
            View Profile
          </button>

          <button
            type="button"
            onClick={onToggleFollow}
            className={`w-full flex items-center justify-center gap-1.5 rounded-[14px] py-2.5 text-xs font-semibold transition border ${followBtnClass}`}
          >
            {isFollowing && <Check className="h-3.5 w-3.5" />}
            {isFollowing ? 'Following' : 'Follow'}
          </button>

          <button
            type="button"
            onClick={onToggleBlock}
            className={`w-full flex items-center justify-center gap-1.5 rounded-[14px] py-2.5 text-xs font-semibold transition border ${blockBtnClass}`}
          >
            <Ban className="h-3.5 w-3.5" />
            <span>{isBlocked ? 'Unblock User' : 'Block User'}</span>
          </button>
        </div>

        {/* Status indicator warning */}
        {isBlocked && (
          <div className={`mt-5 flex items-start gap-2 border rounded-xl p-3 text-[11px] font-medium ${
            isDark ? 'bg-rose-950/40 border-rose-900/60 text-rose-300' : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}>
            <ShieldAlert className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
            <p>You have blocked messages from this user. Unblock them to chat again.</p>
          </div>
        )}
      </div>
    </div>
  );
}