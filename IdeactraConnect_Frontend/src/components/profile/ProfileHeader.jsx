import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Globe, MessageCircle, UserPlus, Users, Zap, Eye, TrendingUp, Share2, Edit3, Check, Clock, UserMinus, Camera } from 'lucide-react';
import ProfileAvatar from './ProfileAvatar';
import { resolveMediaUrl } from '../../services/api';
import { uploadProfileImage } from '../../services/profileImageUpload';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ProfileHeader({
  profile,
  onStartEdit,
  isOwnProfile = true,
  isFollowing = false,
  onFollowToggle,
  connectionStatus = 'none', // 'none', 'pending', 'connected'
  onConnectToggle,
  onAvatarUpload,
  onBlockToggle
}) {
  const navigate = useNavigate();
  const { isDark } = useApp();
  const [copied, setCopied] = useState(false);
  const [showConnectionMenu, setShowConnectionMenu] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [toast, setToast] = useState({ message: '', type: '' });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast({ message: '', type: '' });
    }, 4000);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (isUploading) return;

    setIsUploading(true);
    showToast("Compressing & uploading image...", "success");

    try {
      const url = await uploadProfileImage(file);

      if (onAvatarUpload) {
        const cacheBustedUrl = `${url}?t=${Date.now()}`;
        onAvatarUpload(cacheBustedUrl);
      }
      showToast("Profile image updated successfully!", "success");
    } catch (err) {
      console.error("Failed to upload profile picture:", err);
      showToast("Failed to upload profile image. Please try again.", "error");
    } finally {
      setIsUploading(false);
    }
  };

  const displayName = profile?.full_name || profile?.name || 'Loading…';
  const displayAvatar = profile?.profile_picture || profile?.profile_image || '';
  const displayCover = profile?.cover_banner || profile?.cover_image || '';
  const displayLocation = profile?.location || 'Add location';
  const displayHeadline = profile?.headline || 'Add headline';
  
  // Verification Status check
  const verificationStatus = profile?.verificationStatus || profile?.verification_status || '';
  const isVerified = verificationStatus.includes("Verified");
  const isPremiumVerified = verificationStatus.includes("Premium");

  const followersCount = profile?.followers_count || 0;
  const followingCount = profile?.following_count || 0;
  const connectionsCount = profile?.connections_count || 0;
  const profileViews = profile?.profile_views || 0;

  // Initials fallback
  const initials = displayName
    ? displayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const handleShare = () => {
    const profileUrl = window.location.href;
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleMessageClick = () => {
    if (profile?.id) {
      navigate(`/messaging?userId=${profile.id}`);
    } else {
      navigate('/messaging');
    }
  };

  // Connect button text and styles
  const renderConnectButton = () => {
    if (connectionStatus === 'connected') {
      return (
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowConnectionMenu(!showConnectionMenu)}
            className={`rounded-[14px] border px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 ${
              isDark ? 'border-cyan-500 bg-cyan-950/40 text-cyan-400 hover:bg-cyan-900/60' : 'border-cyan bg-cyan/5 text-cyan hover:bg-cyan/10'
            }`}
          >
            <Check className="h-4 w-4" />
            <span>Connected</span>
          </button>
          
          {showConnectionMenu && (
            <>
              <div className={`absolute left-0 mt-2 w-48 rounded-xl border p-1 shadow-lg z-50 animate-dropdown ${
                isDark ? 'border-gray-700 bg-gray-800' : 'border-slate-200 bg-white'
              }`}>
                <button
                  type="button"
                  onClick={() => {
                    onConnectToggle('remove');
                    setShowConnectionMenu(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-bold text-rose-600 transition cursor-pointer ${
                    isDark ? 'hover:bg-rose-950/40' : 'hover:bg-rose-50'
                  }`}
                >
                  <UserMinus className="h-4 w-4" />
                  <span>Remove Connection</span>
                </button>
              </div>
              <div className="fixed inset-0 z-40" onClick={() => setShowConnectionMenu(false)} />
            </>
          )}
        </div>
      );
    }

    if (connectionStatus === 'pending' || connectionStatus === 'pending_sent') {
      return (
        <button
          type="button"
          onClick={() => onConnectToggle('cancel')}
          className={`rounded-[14px] border px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            isDark ? 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700' : 'border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
          title="Click to cancel request"
        >
          <Clock className="h-4 w-4" />
          <span>Pending Request</span>
        </button>
      );
    }

    if (connectionStatus === 'pending_received') {
      return (
        <button
          type="button"
          onClick={() => onConnectToggle('accept')}
          className="rounded-[14px] bg-cyan-500 text-white px-5 py-2.5 text-xs font-bold transition hover:bg-cyan-600 hover:shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Accept Request</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={() => onConnectToggle('connect')}
        className={`rounded-[14px] px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
          isDark ? 'bg-slate-100 text-slate-900 hover:bg-white shadow-sm' : 'bg-[#0B1736] text-white hover:bg-slate-800 hover:shadow-sm'
        }`}
      >
        <UserPlus className="h-4 w-4" />
        <span>Connect</span>
      </button>
    );
  };

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const nameClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const headlineClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const dividerClass = isDark ? 'border-gray-700/80' : 'border-slate-100';

  return (
    <div className={`overflow-hidden rounded-[32px] border shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      {/* Cover Banner */}
      {displayCover ? (
        <img
          src={resolveMediaUrl(displayCover)}
          alt="Profile Cover"
          className="h-44 w-full object-cover sm:h-52"
        />
      ) : (
        <div
          className="h-44 bg-gradient-to-r from-slate-900 via-[#0B1736] to-slate-800 sm:h-52"
          aria-hidden="true"
        />
      )}

      {/* Main Container */}
      <div className="px-6 pb-8 sm:px-8">
        {/* Avatar */}
        <div className="relative -mt-16 mb-5 w-fit sm:-mt-20 sm:mb-6">
          <div className="relative group">
            {displayAvatar ? (
              <img
                src={resolveMediaUrl(displayAvatar)}
                alt={displayName}
                className={`h-28 w-28 border-4 shadow-lg sm:h-36 sm:w-36 rounded-[24px] object-cover ${
                  isDark ? 'border-[#1b1f23]' : 'border-white'
                }`}
              />
            ) : (
              <div className={`h-28 w-28 border-4 shadow-lg sm:h-36 sm:w-36 rounded-[24px] bg-[#0B1736] flex items-center justify-center ${
                isDark ? 'border-[#1b1f23]' : 'border-white'
              }`}>
                <span className="text-white font-bold text-3xl sm:text-4xl">{initials}</span>
              </div>
            )}
            
            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 text-white rounded-[24px] z-20">
                <span className="h-6 w-6 border-2 border-white border-t-transparent rounded-full animate-spin mb-1" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Uploading</span>
              </div>
            )}
            
            {isOwnProfile && !isUploading && (
              <label className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-[24px] opacity-0 group-hover:opacity-100 transition cursor-pointer">
                <Camera className="h-6 w-6" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            )}
            
            {!isOwnProfile && profile?.online && (
              <span
                className={`absolute bottom-2 right-2 h-4 w-4 rounded-full border-2 bg-emerald-500 ${
                  isDark ? 'border-[#1b1f23]' : 'border-white'
                }`}
                aria-label="Online"
              />
            )}
          </div>
        </div>

        {/* User Identity Details */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className={`break-words text-2xl font-bold sm:text-3xl font-outfit ${nameClass}`}>{displayName}</h1>
            
            {/* Profile Header Verification Badge */}
            {isVerified && (
              <div className="inline-flex items-center justify-center select-none group relative cursor-help" title={verificationStatus}>
                <svg 
                  className={`w-6 h-6 transition-transform duration-200 group-hover:scale-110 ${
                    isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"
                  }`} 
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                </svg>
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-md z-20 whitespace-nowrap">
                  {isPremiumVerified ? "★ Premium Verified" : "Verified Professional"}
                </span>
              </div>
            )}

            {profile?.username && (
              <span className={`text-xs font-semibold ${subTextClass}`}>@{profile.username}</span>
            )}
          </div>
          
          <p className={`text-sm sm:text-base font-semibold leading-relaxed max-w-3xl ${headlineClass}`}>
            {displayHeadline}
          </p>

          <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-bold ${subTextClass}`}>
            {displayLocation && (
              <div className="flex items-center gap-1">
                <MapPin className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                <span>{displayLocation}</span>
              </div>
            )}
            {profile?.website && (
              <div className="flex items-center gap-1">
                <Globe className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
                <a href={`https://${profile.website}`} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline font-semibold">
                  {profile.website}
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Counts display metrics */}
        <div className={`mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-b py-4.5 text-xs font-bold ${
          isDark ? 'border-gray-700/80 text-gray-300' : 'border-slate-100 text-slate-700'
        }`}>
          <div className="flex items-center gap-1.5 cursor-pointer hover:text-cyan-400 transition" onClick={() => navigate('/network?tab=connections')}>
            <Users className={`h-4.5 w-4.5 shrink-0 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <span>{connectionsCount} connections</span>
          </div>

          <div className="flex items-center gap-1.5 cursor-pointer hover:text-cyan-400 transition" onClick={() => navigate('/network?tab=followers')}>
            <Zap className={`h-4.5 w-4.5 shrink-0 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <span>{followersCount} followers</span>
          </div>

          <div className="flex items-center gap-1.5 cursor-pointer hover:text-cyan-400 transition" onClick={() => navigate('/network?tab=following')}>
            <span>{followingCount} following</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Eye className={`h-4.5 w-4.5 shrink-0 ${isDark ? 'text-gray-500' : 'text-slate-400'}`} />
            <span>{profileViews} profile views</span>
          </div>
        </div>

        {/* Buttons Action bar */}
        <div className="mt-6 flex flex-wrap gap-3">
          {isOwnProfile ? (
            <>
              <button
                type="button"
                onClick={onStartEdit}
                className={`rounded-[14px] px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 ${
                  isDark ? 'bg-slate-100 text-slate-900 hover:bg-white shadow-sm' : 'bg-[#0B1736] text-white hover:bg-slate-800 hover:shadow-sm'
                }`}
              >
                <Edit3 className="h-4 w-4" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className={`rounded-[14px] border px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 ${
                  copied 
                    ? (isDark ? 'bg-emerald-950/50 border-emerald-700 text-emerald-400' : 'bg-emerald-50 border-emerald-300 text-emerald-700') 
                    : (isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50')
                }`}
              >
                <Share2 className="h-4 w-4" />
                <span>{copied ? 'Link Copied!' : 'Share Profile'}</span>
              </button>
            </>
          ) : profile.is_blocked ? (
            <button
              type="button"
              onClick={onBlockToggle}
              className="rounded-[14px] bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>Unblock</span>
            </button>
          ) : (
            <>
              {renderConnectButton()}

              <button
                type="button"
                onClick={onFollowToggle}
                className={`rounded-[14px] px-5 py-2.5 text-xs font-bold transition border flex items-center gap-1.5 ${
                  isFollowing
                    ? (isDark ? 'border-gray-700 bg-gray-800 text-gray-300 hover:bg-gray-700' : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100')
                    : (isDark ? 'border-gray-600 bg-slate-100 text-slate-900 hover:bg-white' : 'border-[#0B1736] bg-white text-[#0B1736] hover:bg-slate-50')
                }`}
              >
                {isFollowing && <Check className={`h-3.5 w-3.5 shrink-0 ${isDark ? 'text-gray-300' : 'text-slate-700'}`} />}
                <span>{isFollowing ? 'Following' : 'Follow'}</span>
              </button>

              <button
                type="button"
                onClick={handleMessageClick}
                className={`rounded-[14px] border px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 ${
                  isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <MessageCircle className={`h-4 w-4 shrink-0 ${isDark ? 'text-gray-400' : 'text-slate-400'}`} />
                <span>Message</span>
              </button>

              <button
                type="button"
                onClick={onBlockToggle}
                className={`rounded-[14px] border border-rose-300 text-rose-600 px-5 py-2.5 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isDark ? 'bg-gray-800 hover:bg-rose-950/40 border-rose-800' : 'bg-white hover:bg-rose-50'
                }`}
              >
                <span>Block</span>
              </button>
            </>
          )}
        </div>

      </div>
      
      {toast.message && (
        <div className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white shadow-lg transition-all duration-300 ${
          toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
        }`}>
          <span>{toast.type === 'success' ? '✓' : '✗'}</span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}