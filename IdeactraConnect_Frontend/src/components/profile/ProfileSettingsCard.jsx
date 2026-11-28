import React, { useState, useEffect } from 'react';
import { Globe, Link, Ban, X, ShieldCheck, Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api, { resolveMediaUrl } from '../../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ProfileSettingsCard() {
  const { user: currentUser, updateUser } = useAuth();
  const { isDark, profileData, updateProfileData } = useApp();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isVerificationModalOpen, setIsVerificationModalOpen] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingTier, setIsSavingTier] = useState(false);
  const [error, setError] = useState('');

  // Active Verification Tier extraction
  const currentVerification = 
    currentUser?.verificationStatus || 
    currentUser?.verification_status || 
    profileData?.verificationStatus || 
    profileData?.verification_status || 
    'Normal';

  const activeName = currentUser?.full_name || profileData?.name || profileData?.full_name || 'me';
  const slug = activeName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const profileUrl = `ideactraconnect.com/in/${slug}`;

  const fetchBlockedUsers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await api.get('/blocks');
      setBlockedUsers(response.data || []);
    } catch (err) {
      console.error('Failed to load blocked users:', err);
      setError('Could not load blocked list.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      fetchBlockedUsers();
    }
  }, [isModalOpen]);

  const handleUnblock = async (userId) => {
    try {
      await api.post(`/blocks/unblock/${userId}`);
      setBlockedUsers(prev => prev.filter(u => u.id !== userId));
    } catch (err) {
      console.error('Failed to unblock user:', err);
    }
  };

  const handleUpdateVerificationTier = async (newStatus) => {
    setIsSavingTier(true);
    try {
      // Send update to backend profile endpoint
      const response = await api.put('/profile/me', {
        verification_status: newStatus,
        verificationStatus: newStatus
      });

      const updatedUserObj = response.data || { verification_status: newStatus, verificationStatus: newStatus };

      // Sync immediately across AuthContext and AppContext
      if (updateUser) {
        updateUser({ verification_status: newStatus, verificationStatus: newStatus });
      }
      if (updateProfileData) {
        updateProfileData(updatedUserObj);
      }

      // Dispatch global window event so any listening component updates instantly
      window.dispatchEvent(new CustomEvent('profile-updated', { detail: updatedUserObj }));

      setIsVerificationModalOpen(false);
    } catch (err) {
      console.error('Failed to update verification tier:', err);
      // Fallback local state sync even if endpoint errors out
      if (updateUser) {
        updateUser({ verification_status: newStatus, verificationStatus: newStatus });
      }
      setIsVerificationModalOpen(false);
    } finally {
      setIsSavingTier(false);
    }
  };

  // Dynamic Theme Styling
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const itemRowClass = isDark 
    ? 'bg-gray-800/60 border-gray-700 hover:bg-gray-800' 
    : 'bg-slate-50 border-slate-200 hover:bg-slate-100/80';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const modalBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';

  return (
    <div className={`rounded-[32px] border p-6 shadow-md transition hover:shadow-lg duration-200 ${cardBgClass}`}>
      <h3 className={`text-lg font-semibold mb-4 ${headingClass}`}>Profile Settings</h3>

      <div className="space-y-3">
        {/* Verification Tier Selector Row */}
        <div 
          onClick={() => setIsVerificationModalOpen(true)}
          className={`flex items-center justify-between gap-3 rounded-[12px] border p-3 transition cursor-pointer ${itemRowClass}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <ShieldCheck className="h-4 w-4 text-blue-500 flex-shrink-0" />
            <span className={`text-sm font-semibold ${headingClass}`}>Verification Tier</span>
          </div>
          <span className="text-xs font-bold text-blue-500 flex-shrink-0 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
            {currentVerification.includes("Premium") ? "★ Premium Executive" : currentVerification.includes("Verified") ? "Verified Identity" : "Standard"}
          </span>
        </div>

        <div className={`flex items-center justify-between gap-3 rounded-[12px] border p-3 transition cursor-pointer ${itemRowClass}`}>
          <div className="flex items-center gap-3 min-w-0">
            <Globe className={`h-4 w-4 flex-shrink-0 ${isDark ? 'text-gray-300' : 'text-slate-800'}`} />
            <span className={`text-sm font-semibold ${headingClass}`}>Profile Language</span>
          </div>
          <span className={`text-xs font-medium flex-shrink-0 ${subTextClass}`}>English</span>
        </div>

        <div className={`flex items-center justify-between gap-3 rounded-[12px] border p-3 transition cursor-pointer ${itemRowClass}`}>
          <div className="flex items-center gap-3 min-w-0">
            <Link className={`h-4 w-4 flex-shrink-0 ${isDark ? 'text-gray-300' : 'text-slate-800'}`} />
            <span className={`text-sm font-semibold ${headingClass}`}>Public Profile URL</span>
          </div>
          <span className={`text-xs font-medium truncate max-w-[120px] ${subTextClass}`}>{profileUrl}</span>
        </div>

        {/* Blocked Users Section */}
        <div 
          onClick={() => setIsModalOpen(true)}
          className={`flex items-center justify-between gap-3 rounded-[12px] border p-3 transition cursor-pointer ${itemRowClass}`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Ban className="h-4 w-4 text-rose-500 flex-shrink-0" />
            <span className={`text-sm font-semibold ${headingClass}`}>Blocked Users</span>
          </div>
          <span className="text-xs font-semibold text-rose-500 flex-shrink-0">Manage</span>
        </div>
      </div>

      {/* Verification Tier Modal */}
      {isVerificationModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-md rounded-[32px] border p-6 shadow-2xl relative transition-colors duration-200 ${modalBgClass}`}>
            <button
              onClick={() => setIsVerificationModalOpen(false)}
              className={`absolute right-6 top-6 rounded-full p-1.5 transition cursor-pointer ${
                isDark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className={`text-lg font-bold mb-2 font-outfit ${headingClass}`}>Select Verification Tier</h3>
            <p className={`text-xs mb-6 ${subTextClass}`}>Choose your account verification level to instantly update your badge across Home, Feed, and Profile views.</p>

            <div className="space-y-3">
              {[
                { label: 'Standard Account', value: 'Normal', desc: 'No verification badge shown.' },
                { label: 'Verified Identity', value: 'Verified', desc: 'Displays a verified checkmark badge.' },
                { label: '★ Premium Executive', value: 'Premium Verified', desc: 'Displays a highlighted premium executive badge.' },
              ].map((tier) => {
                const isSelected = currentVerification.toLowerCase().includes(tier.value.toLowerCase()) || (tier.value === 'Normal' && (!currentVerification || currentVerification === 'Normal'));
                return (
                  <div
                    key={tier.value}
                    onClick={() => !isSavingTier && handleUpdateVerificationTier(tier.value)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition cursor-pointer ${
                      isSelected 
                        ? (isDark ? 'border-blue-500 bg-blue-950/40 text-white' : 'border-blue-600 bg-blue-50/80 text-slate-900')
                        : (isDark ? 'border-gray-700 bg-gray-800/60 hover:bg-gray-800' : 'border-slate-200 bg-slate-50 hover:bg-slate-100')
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{tier.label}</p>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{tier.desc}</p>
                    </div>
                    {isSelected && <Check className="h-5 w-5 text-blue-500 shrink-0" />}
                  </div>
                );
              })}
            </div>

            {isSavingTier && (
              <div className="mt-4 text-center text-xs font-semibold text-blue-500 animate-pulse">
                Saving verification changes...
              </div>
            )}
          </div>
        </div>
      )}

      {/* Blocked Users Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className={`w-full max-w-md rounded-[32px] border p-6 shadow-2xl relative transition-colors duration-200 ${modalBgClass}`}>
            <button
              onClick={() => setIsModalOpen(false)}
              className={`absolute right-6 top-6 rounded-full p-1.5 transition cursor-pointer ${
                isDark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
              }`}
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className={`text-lg font-bold mb-5 font-outfit ${headingClass}`}>Blocked Users</h3>

            {isLoading ? (
              <div className="py-12 text-center font-medium text-slate-400">
                <span className="h-6 w-6 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin inline-block mr-2 align-middle" />
                <span>Loading...</span>
              </div>
            ) : error ? (
              <p className="py-6 text-center text-sm font-semibold text-rose-500">{error}</p>
            ) : blockedUsers.length === 0 ? (
              <div className={`py-12 text-center font-medium text-sm ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                <p>No blocked users.</p>
                <p className="text-xs text-slate-400 mt-1">Users you block will appear here.</p>
              </div>
            ) : (
              <div className="max-h-[300px] overflow-y-auto space-y-3 pr-1 custom-scrollbar">
                {blockedUsers.map(user => (
                  <div key={user.id} className={`flex items-center justify-between gap-3 p-2.5 rounded-xl border ${
                    isDark ? 'border-gray-700 bg-gray-800/80' : 'border-slate-100 bg-slate-50'
                  }`}>
                    <div className="flex items-center gap-3 min-w-0">
                      {user.profile_picture ? (
                        <img
                          src={resolveMediaUrl(user.profile_picture)}
                          alt=""
                          className="h-9 w-9 rounded-xl object-cover shrink-0"
                        />
                      ) : (
                        <div className="h-9 w-9 rounded-xl bg-[#0B1736] flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className={`text-xs font-bold truncate ${headingClass}`}>{user.full_name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user.headline || 'Member'}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleUnblock(user.id)}
                      className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold px-3 py-1.5 transition shrink-0 cursor-pointer"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}