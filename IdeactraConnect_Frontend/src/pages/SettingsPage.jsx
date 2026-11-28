import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { settingsService } from '../services/settingsService';
import api from '../services/api';
import { 
  privacyPolicyContent, 
  userAgreementContent, 
  eulaContent, 
  communityPoliciesContent,
  helpCenterContent,
  accessibilityContent,
  recommendationContent
} from './legalData';
import { User, Lock, Eye, Shield, BarChart2, Bell, Search, Moon, Sun } from 'lucide-react';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('account');
  
  // Consume Global State
  const { themeMode, setThemeMode, isDark, profileData, updateGlobalProfile } = useApp();

  const [currentSubView, setCurrentSubView] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [activeProfileEditRow, setActiveProfileEditRow] = useState(null); 
  
  const [toastMessage, setToastMessage] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Interactive States for Account preferences
  const [appLanguage, setAppLanguage] = useState('English');
  const [contentLanguage, setContentLanguage] = useState('English');
  const [autoplayVideos, setAutoplayVideos] = useState('On');
  const [soundEffects, setSoundEffects] = useState('On');
  const [showingProfilePhotos, setShowingProfilePhotos] = useState('All IdeactraConnect members');
  const [preferredFeedView, setPreferredFeedView] = useState('Most relevant posts (Recommended)');
  const [unfollowedCount, setUnfollowedCount] = useState(0);

  // Syncing configuration states
  const [calendarSync, setCalendarSync] = useState('Disconnected');
  const [contactsSync, setContactsSync] = useState('Disconnected');

  // Subscriptions configuration states
  const [premiumPlan, setPremiumPlan] = useState('Free Basic Tier');

  // Interactive States for Sign in & security
  const [userEmail, setUserEmail] = useState(profileData?.email || '');
  const [userPhone, setUserPhone] = useState(profileData?.phone || '+1 (555) 019-2834');
  const [twoFactorAuth, setTwoFactorAuth] = useState('Off');
  const [securityError, setSecurityError] = useState(null);

  useEffect(() => {
    if (profileData?.email) setUserEmail(profileData.email);
    if (profileData?.phone) setUserPhone(profileData.phone);
  }, [profileData]);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Visibility states
  const [profileViewingVisibility, setProfileViewingVisibility] = useState('Your name and headline');
  const [pageVisitVisibility, setPageVisitVisibility] = useState('On');
  const [emailVisibilityState, setEmailVisibilityState] = useState('Anyone');
  const [connectionVisibilityState, setConnectionVisibilityState] = useState('Off');
  const [followVisibilityState, setFollowVisibilityState] = useState('Only visible to me');
  const [organizationRepresentation, setOrganizationRepresentation] = useState('On');
  const [exportDataVisibility, setExportDataVisibility] = useState('Off');
  const [discoverByEmail, setDiscoverByEmail] = useState('Anyone');
  const [discoverByPhone, setDiscoverByPhone] = useState('Nobody');
  
  const [activeStatusState, setActiveStatusState] = useState('Your Connections only');
  const [shareProfileUpdates, setShareProfileUpdates] = useState('On');
  const [notifyInNews, setNotifyInNews] = useState('On');
  const [mentionsTagsState, setMentionsTagsState] = useState('On');

  const [isProfilePrivate, setIsProfilePrivate] = useState(profileData?.is_private || false);

  useEffect(() => {
    if (profileData?.is_private !== undefined) {
      setIsProfilePrivate(profileData.is_private);
    }
  }, [profileData?.is_private]);

  const handleTogglePrivacy = async (val) => {
    setIsSaving(true);
    try {
      await settingsService.updateProfileInformation({ isPrivate: val });
      if (updateGlobalProfile) {
        await updateGlobalProfile({ is_private: val });
      }
      setIsProfilePrivate(val);
      triggerToast(`Profile privacy updated to ${val ? 'Private' : 'Public'}`);
    } catch (err) {
      console.error("Failed to update profile privacy setting:", err);
      triggerToast("Failed to save changes.");
    } finally {
      setIsSaving(false);
      setActiveProfileEditRow(null);
    }
  };

  // Data Privacy states
  const [academicResearch, setAcademicResearch] = useState('On');
  const [aiImprovement, setAiImprovement] = useState('On');
  const [researchInvitations, setResearchInvitations] = useState('On');
  const [marketingEmails, setMarketingEmails] = useState('Off');
  const [recruiterCalls, setRecruiterCalls] = useState('On');

  // Ads states
  const [adsConnections, setAdsConnections] = useState('On');
  const [adsCompanies, setAdsCompanies] = useState('On');
  const [adsGroups, setAdsGroups] = useState('On');

  // Notifications states
  const [notifJobSearch, setNotifJobSearch] = useState('On');
  const [notifHiring, setNotifHiring] = useState('On');
  const [notifConnecting, setNotifConnecting] = useState('On');
  const [notifNetworkCatchUp, setNotifNetworkCatchUp] = useState('On');
  const [notifPostingComment, setNotifPostingComment] = useState('On');
  const [notifMessaging, setNotifMessaging] = useState('On');
  const [notifGroups, setNotifGroups] = useState('On');
  const [notifPages, setNotifPages] = useState('On');
  const [notifEvents, setNotifEvents] = useState('On');
  const [notifNewsReports, setNotifNewsReports] = useState('On');
  const [notifUpdatingProfile, setNotifUpdatingProfile] = useState('On');
  const [notifVerifications, setNotifVerifications] = useState('On');

  // Temporary editing form cache state
  const [editFields, setEditFields] = useState({
    name: profileData?.name || profileData?.full_name || 'Jane Doe',
    location: profileData?.location || 'San Francisco, CA',
    industry: profileData?.industry || 'Technology',
    gender: profileData?.gender || 'Prefer not to say',
    verificationStatus: profileData?.verificationStatus || profileData?.verification_status || 'Verified Standard Professional'
  });

  const handleBackToApp = () => {
    window.location.href = '/'; 
  };

  const openLegalModal = (type) => {
    if (type === 'privacy-policy') setModalData(privacyPolicyContent);
    else if (type === 'agreement') setModalData(userAgreementContent);
    else if (type === 'eula') setModalData(eulaContent);
    else if (type === 'policies') setModalData(communityPoliciesContent);
    else if (type === 'help') setModalData(helpCenterContent);
    else if (type === 'accessibility') setModalData(accessibilityContent);
    else if (type === 'transparency') setModalData(recommendationContent);
    else {
      setModalData({
        title: "IdeactraConnect Reference Documentation",
        lastUpdated: "Effective: July 17, 2026",
        introduction: "Welcome to the IdeactraConnect reference area.",
        sections: [{ heading: "Information Reference", body: "Please contact support for official localized terms." }]
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveProfileRow = async () => {
    setIsSaving(true);
    const updates = {
      ...editFields,
      full_name: editFields.name,
      verification_status: editFields.verificationStatus
    };

    try {
      await settingsService.updateProfileInformation(updates);
      if (updateGlobalProfile) await updateGlobalProfile(updates);
      triggerToast('Profile changes saved successfully across the app!');
    } catch (err) {
      console.error("Failed to save profile changes:", err);
      triggerToast('Saved locally.');
    } finally {
      setIsSaving(false);
      setActiveProfileEditRow(null);
    }
  };

  const handleUpdateEmail = async (e) => {
    e.preventDefault();
    setSecurityError(null);
    try {
      const res = await api.post('/auth/update-email', { email: userEmail });
      triggerToast(res.data.message || 'Email updated successfully!');
      if (updateGlobalProfile) updateGlobalProfile({ email: userEmail });
      setActiveProfileEditRow(null);
    } catch (err) {
      setSecurityError(err.response?.data?.detail || "Failed to update email.");
    }
  };

  const handleUpdatePhone = async (e) => {
    e.preventDefault();
    setSecurityError(null);
    try {
      const res = await api.post('/auth/update-phone', { phone: userPhone });
      triggerToast(res.data.message || 'Phone number updated!');
      if (updateGlobalProfile) updateGlobalProfile({ phone: userPhone });
      setActiveProfileEditRow(null);
    } catch (err) {
      setSecurityError(err.response?.data?.detail || "Failed to update phone number.");
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.post('/auth/change-password', {
        current_password: currentPassword,
        new_password: newPassword
      });

      triggerToast('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setActiveProfileEditRow(null);
    } catch (err) {
      console.error("Failed to change password:", err);
      setPasswordError(
        err.response?.data?.detail || "Failed to change password. Please check your current password."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const mainTabs = [
    { id: 'account', label: 'Account preferences', icon: User },
    { id: 'security', label: 'Sign in & security', icon: Lock },
    { id: 'visibility', label: 'Visibility', icon: Eye },
    { id: 'privacy', label: 'Data privacy', icon: Shield },
    { id: 'advertising', label: 'Advertising data', icon: BarChart2 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const footers = [
    { label: 'Help Center', id: 'help' },
    { label: 'Professional Community Policies', id: 'policies' },
    { label: 'Privacy Policy', id: 'privacy-policy' },
    { label: 'Accessibility', id: 'accessibility' },
    { label: 'Recommendation Transparency', id: 'transparency' },
    { label: 'User Agreement', id: 'agreement' },
    { label: 'End User License Agreement', id: 'eula' }
  ];

  // Exact Dashboard Styling Tokens matching JobsPage with increased padding/gaps for top pill ribbon buttons
  const bgClass = isDark ? 'bg-[#121212] text-white' : 'bg-[#f5f5f7] text-slate-900';
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headerBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-slate-900';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const dividerClass = isDark ? 'divide-gray-700' : 'divide-slate-200';
  const rowHoverClass = isDark ? 'bg-gray-800/60 hover:bg-gray-800 border border-gray-700 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border border-transparent';
  const inputBgClass = isDark
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white';
  const actionBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  const verificationStatusText = profileData?.verificationStatus || profileData?.verification_status || editFields?.verificationStatus || 'Verified Standard Professional';
  const isPremiumVerified = verificationStatusText.includes("Premium");

  const displayName = profileData?.name || profileData?.full_name || 'Jane Doe';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'JD';

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-200 ${bgClass}`}>
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-6 z-50 bg-emerald-700 text-white text-xs font-semibold px-4 py-2.5 rounded-[12px] shadow-xl flex items-center gap-2">
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Matching QuickAccessSection Standard */}
      <header className={`sticky top-0 z-40 border-b py-4 px-6 sm:px-8 flex items-center justify-between shadow-sm transition-colors ${headerBgClass}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#0B1736] text-sm font-bold text-white shadow-sm">
              I
            </div>
            <span className={`font-semibold text-lg tracking-tight ${headingClass}`}>Settings</span>
          </div>
          <span className="text-slate-300">|</span>
          <button 
            type="button"
            onClick={handleBackToApp} 
            className={`text-xs font-semibold px-4 py-2 rounded-[12px] border transition-all ${
              isDark 
                ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' 
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            ← Back to App
          </button>
        </div>

        {/* Search Bar */}
        <div className="hidden md:flex items-center relative w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search all settings..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded-[12px] border py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition ${inputBgClass}`}
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setThemeMode(themeMode === 'on' ? 'off' : 'on')}
            className={`p-2.5 rounded-full border text-sm transition-all shadow-sm focus:outline-none ${
              isDark 
                ? 'bg-gray-800 border-gray-700 text-amber-400 hover:bg-gray-700' 
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
           
          <div className="h-9 w-9 rounded-full bg-[#0B1736] flex items-center justify-center text-xs font-bold text-white select-none shadow-sm">
            {initials}
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="max-w-5xl mx-auto mt-6 px-4 sm:px-6 lg:px-8 pb-16 space-y-6">
        
        {/* Horizontal Navigation Ribbon with increased padding and comfortable spacing */}
        <div className={`rounded-[28px] border p-4.5 sm:p-5 shadow-sm flex items-center gap-3.5 overflow-x-auto transition-colors duration-200 ${cardBgClass}`}>
          {mainTabs.map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCurrentSubView(null); 
                }}
                className={`flex items-center gap-2.5 px-5 py-3.5 text-xs font-semibold rounded-[16px] transition shrink-0 whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#0B1736] text-white shadow-sm'
                    : (isDark ? 'bg-gray-800/60 hover:bg-gray-800 border border-gray-700 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border border-transparent')
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Card Layout */}
        <div className={`rounded-[28px] border p-6 sm:p-8 shadow-sm transition-colors duration-200 ${cardBgClass}`}>
          <div className="space-y-6">
             
            {/* 1. ACCOUNT PREFERENCES VIEW */}
            {activeTab === 'account' && (
              <div className="space-y-6">
                {currentSubView === null ? (
                  <>
                    <div className={`rounded-[20px] border p-5 ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h1 className={`text-lg font-semibold tracking-tight ${headingClass}`}>
                          {displayName}
                        </h1>
                        {verificationStatusText ? (
                          <div className="inline-flex items-center justify-center select-none group relative cursor-help" title={verificationStatusText}>
                            <svg className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"}`} viewBox="0 0 24 24">
                              <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow-md z-10">
                              {isPremiumVerified ? "★ Premium Verified" : "Standard Verified"}
                            </span>
                          </div>
                        ) : null}
                      </div>
                      <p className={`mt-1 text-xs font-medium ${subTextClass}`}>{profileData?.industry || 'Technology'} • {profileData?.location || 'San Francisco, CA'}</p>
                    </div>

                    <div className="space-y-3">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Profile information</h3>
                      <div className={`divide-y text-xs ${dividerClass}`}>
                        <div className="py-3">
                          <div onClick={() => {
                            setEditFields({
                              name: profileData?.name || profileData?.full_name || 'Jane Doe',
                              location: profileData?.location || 'San Francisco, CA',
                              industry: profileData?.industry || 'Technology',
                              gender: profileData?.gender || 'Prefer not to say',
                              verificationStatus: profileData?.verificationStatus || profileData?.verification_status || 'Verified Standard Professional'
                            });
                            setActiveProfileEditRow(activeProfileEditRow === 'name-location' ? null : 'name-location');
                          }} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div>
                              <div className="font-medium text-sm">Name, location, and industry</div>
                              {activeProfileEditRow !== 'name-location' && (
                                <div className={`text-xs mt-0.5 ${subTextClass}`}>
                                  {displayName} • {profileData?.location || 'San Francisco, CA'} • {profileData?.industry || 'Technology'}
                                </div>
                              )}
                            </div>
                            <span className={`font-semibold ${subTextClass}`}>{activeProfileEditRow === 'name-location' ? '↓' : '→'}</span>
                          </div>
                          {activeProfileEditRow === 'name-location' && (
                            <div className={`mt-3 p-4 rounded-[16px] border text-xs space-y-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className={`block font-semibold mb-1 ${headingClass}`}>Display Name</label>
                                  <input type="text" value={editFields.name || ''} onChange={(e) => setEditFields({ ...editFields, name: e.target.value })} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                                </div>
                                <div>
                                  <label className={`block font-semibold mb-1 ${headingClass}`}>Geographic Location</label>
                                  <input type="text" value={editFields.location || ''} onChange={(e) => setEditFields({ ...editFields, location: e.target.value })} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setActiveProfileEditRow(null)} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Cancel</button>
                                <button type="button" onClick={() => handleSaveProfileRow()} disabled={isSaving} className={`rounded-[12px] px-4 py-2 text-xs font-semibold transition ${actionBtnClass}`}>
                                  {isSaving ? 'Saving...' : 'Save'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'demographic' ? null : 'demographic')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div>
                              <div className="font-medium text-sm">Personal demographic info</div>
                              {activeProfileEditRow !== 'demographic' && <div className={`text-xs mt-0.5 ${subTextClass}`}>Gender: {profileData?.gender || 'Prefer not to say'}</div>}
                            </div>
                            <span className={`font-semibold ${subTextClass}`}>{activeProfileEditRow === 'demographic' ? '↓' : '→'}</span>
                          </div>
                          {activeProfileEditRow === 'demographic' && (
                            <div className={`mt-3 p-4 rounded-[16px] border text-xs space-y-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <select value={editFields.gender || 'Prefer not to say'} onChange={(e) => setEditFields({ ...editFields, gender: e.target.value })} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Non-binary">Non-binary</option>
                                <option value="Prefer not to say">Prefer not to say</option>
                              </select>
                              <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setActiveProfileEditRow(null)} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Cancel</button>
                                <button type="button" onClick={() => handleSaveProfileRow()} disabled={isSaving} className={`rounded-[12px] px-4 py-2 text-xs font-semibold transition ${actionBtnClass}`}>
                                  {isSaving ? 'Saving...' : 'Save'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'verifications' ? null : 'verifications')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div>
                              <div className="font-medium text-sm">Verifications</div>
                              {activeProfileEditRow !== 'verifications' && <div className={`text-xs mt-0.5 ${subTextClass}`}>{verificationStatusText}</div>}
                            </div>
                            <span className={`font-semibold ${subTextClass}`}>{activeProfileEditRow === 'verifications' ? '↓' : '→'}</span>
                          </div>
                          {activeProfileEditRow === 'verifications' && (
                            <div className={`mt-3 p-4 rounded-[16px] border text-xs space-y-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <div className="grid grid-cols-2 gap-2">
                                <div onClick={() => setEditFields({ ...editFields, verificationStatus: "Verified Standard Professional" })} className={`p-3 border rounded-[12px] cursor-pointer font-semibold transition-all text-center ${editFields.verificationStatus === "Verified Standard Professional" ? "bg-[#0B1736] text-white border-transparent" : (isDark ? "bg-gray-900 text-gray-200 border-gray-700" : "bg-white text-slate-900 border-slate-200")}`}>Standard Identity</div>
                                <div onClick={() => setEditFields({ ...editFields, verificationStatus: "Verified Premium Executive" })} className={`p-3 border rounded-[12px] cursor-pointer font-semibold transition-all text-center ${editFields.verificationStatus === "Verified Premium Executive" ? "bg-[#0B1736] text-white border-transparent" : (isDark ? "bg-gray-900 text-gray-200 border-gray-700" : "bg-white text-slate-900 border-slate-200")}`}>Premium Executive</div>
                              </div>
                              <div className="flex justify-end gap-2 pt-1">
                                <button type="button" onClick={() => setActiveProfileEditRow(null)} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Cancel</button>
                                <button type="button" onClick={() => handleSaveProfileRow()} disabled={isSaving} className={`rounded-[12px] px-4 py-2 text-xs font-semibold transition ${actionBtnClass}`}>
                                  {isSaving ? 'Updating...' : 'Update'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>General preferences</h3>
                      <div className={`divide-y text-xs ${dividerClass}`}>
                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'language' ? null : 'language')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Language</div>
                            <span className={`font-semibold ${subTextClass}`}>{appLanguage} →</span>
                          </div>
                          {activeProfileEditRow === 'language' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex justify-between gap-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <select value={appLanguage} onChange={(e) => { setAppLanguage(e.target.value); setActiveProfileEditRow(null); triggerToast(`Language changed to ${e.target.value}`); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>English</option><option>Spanish</option><option>French</option><option>German</option></select>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'content-lang' ? null : 'content-lang')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Content language</div>
                            <span className={`font-semibold ${subTextClass}`}>{contentLanguage} →</span>
                          </div>
                          {activeProfileEditRow === 'content-lang' && (
                            <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <select value={contentLanguage} onChange={(e) => { setContentLanguage(e.target.value); setActiveProfileEditRow(null); triggerToast('Content language updated'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>English</option><option>Spanish</option><option>German</option></select>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'autoplay' ? null : 'autoplay')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Autoplay videos</div>
                            <span className={`font-semibold ${subTextClass}`}>{autoplayVideos} →</span>
                          </div>
                          {activeProfileEditRow === 'autoplay' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { setAutoplayVideos('On'); setActiveProfileEditRow(null); triggerToast('Autoplay enabled'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button>
                              <button type="button" onClick={() => { setAutoplayVideos('Off'); setActiveProfileEditRow(null); triggerToast('Autoplay disabled'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'sound' ? null : 'sound')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Sound effects</div>
                            <span className={`font-semibold ${subTextClass}`}>{soundEffects} →</span>
                          </div>
                          {activeProfileEditRow === 'sound' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { setSoundEffects('On'); setActiveProfileEditRow(null); triggerToast('Sound effects enabled'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button>
                              <button type="button" onClick={() => { setSoundEffects('Off'); setActiveProfileEditRow(null); triggerToast('Sound effects disabled'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'photos-visibility' ? null : 'photos-visibility')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Showing profile photos</div>
                            <span className={`font-semibold ${subTextClass}`}>{showingProfilePhotos} →</span>
                          </div>
                          {activeProfileEditRow === 'photos-visibility' && (
                            <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <select value={showingProfilePhotos} onChange={(e) => { setShowingProfilePhotos(e.target.value); setActiveProfileEditRow(null); triggerToast('Photo visibility updated'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>All IdeactraConnect members</option><option>Your network</option></select>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'feed-view' ? null : 'feed-view')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Preferred feed view</div>
                            <span className={`font-semibold ${subTextClass}`}>{preferredFeedView} →</span>
                          </div>
                          {activeProfileEditRow === 'feed-view' && (
                            <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <select value={preferredFeedView} onChange={(e) => { setPreferredFeedView(e.target.value); setActiveProfileEditRow(null); triggerToast('Feed preference saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Most relevant posts (Recommended)</option><option>Recent updates first</option></select>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'unfollowed' ? null : 'unfollowed')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">People you unfollowed</div>
                            <span className={`font-semibold ${subTextClass}`}>{unfollowedCount} accounts →</span>
                          </div>
                          {activeProfileEditRow === 'unfollowed' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { setUnfollowedCount(0); setActiveProfileEditRow(null); triggerToast('Unfollowed list cleared'); }} className="rounded-[12px] bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 text-xs font-semibold">Reset</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Syncing options</h3>
                      <div className={`divide-y text-xs ${dividerClass}`}>
                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'sync-calendar' ? null : 'sync-calendar')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Sync calendar</div>
                            <span className={`font-semibold ${subTextClass}`}>{calendarSync} →</span>
                          </div>
                          {activeProfileEditRow === 'sync-calendar' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { const newSync = calendarSync === 'Connected' ? 'Disconnected' : 'Connected'; setCalendarSync(newSync); setActiveProfileEditRow(null); triggerToast(`Calendar ${newSync}`); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>{calendarSync === 'Connected' ? 'Disconnect' : 'Connect'}</button>
                            </div>
                          )}
                        </div>

                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'sync-contacts' ? null : 'sync-contacts')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Sync contacts</div>
                            <span className={`font-semibold ${subTextClass}`}>{contactsSync} →</span>
                          </div>
                          {activeProfileEditRow === 'sync-contacts' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { const newSync = contactsSync === 'Connected' ? 'Disconnected' : 'Connected'; setContactsSync(newSync); setActiveProfileEditRow(null); triggerToast(`Contacts ${newSync}`); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>{contactsSync === 'Connected' ? 'Disconnect' : 'Connect'}</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Subscriptions & payments</h3>
                      <div className={`divide-y text-xs ${dividerClass}`}>
                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'upgrade-tier' ? null : 'upgrade-tier')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                            <div className="font-medium text-sm">Upgrade for Free</div>
                            <span className={`font-semibold ${subTextClass}`}>{premiumPlan} →</span>
                          </div>
                          {activeProfileEditRow === 'upgrade-tier' && (
                            <div className={`mt-3 p-4 rounded-[16px] border flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                              <button type="button" onClick={() => { const newPlan = premiumPlan === 'Premium Active' ? 'Free Basic Tier' : 'Premium Active'; setPremiumPlan(newPlan); setActiveProfileEditRow(null); triggerToast(`Subscription plan: ${newPlan}`); }} className="rounded-[12px] bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-semibold">Toggle Upgrade</button>
                            </div>
                          )}
                        </div>
                        <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Manage Premium account</div><span className={subTextClass}>→</span></div>
                        <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">View purchase history</div><span className={subTextClass}>→</span></div>
                      </div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Partners & services</h3>
                      <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition text-xs ${rowHoverClass}`}><div className="font-medium text-sm">Microsoft</div><span className={subTextClass}>→</span></div>
                    </div>

                    <div className="space-y-3 pt-2">
                      <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Account management</h3>
                      <div className={`divide-y text-xs ${dividerClass}`}>
                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'hibernate' ? null : 'hibernate')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition text-xs ${rowHoverClass}`}><div className="font-medium text-sm">Hibernate account</div><span className="text-amber-600 font-semibold">→</span></div>
                          {activeProfileEditRow === 'hibernate' && (
                            <div className={`p-4 text-xs mt-3 rounded-[16px] border border-amber-500/20 flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-amber-50'}`}>
                              <button type="button" onClick={() => { triggerToast('Account placed in hibernation mode'); setActiveProfileEditRow(null); }} className="rounded-[12px] bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 text-xs font-semibold">Confirm</button>
                            </div>
                          )}
                        </div>
                        <div className="py-3">
                          <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'close-account' ? null : 'close-account')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition text-xs ${rowHoverClass}`}><div className="font-medium text-sm">Close and delete account</div><span className="text-rose-600 font-semibold">→</span></div>
                          {activeProfileEditRow === 'close-account' && (
                            <div className={`p-4 text-xs mt-3 rounded-[16px] border border-rose-500/20 flex justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-rose-50'}`}>
                              <button type="button" onClick={() => { triggerToast('Account deactivation requested'); setActiveProfileEditRow(null); }} className="rounded-[12px] bg-rose-600 hover:bg-rose-500 text-white px-4 py-2 text-xs font-semibold">Delete Permanently</button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            )}

            {/* 2. SIGN IN & SECURITY VIEW */}
            {activeTab === 'security' && (
              <div className="space-y-4">
                <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Account access</h3>
                <div className={`divide-y text-xs ${dividerClass}`}>
                  
                  {/* Email Update Row */}
                  <div className="py-3">
                    <div onClick={() => { setSecurityError(null); setActiveProfileEditRow(activeProfileEditRow === 'edit-email' ? null : 'edit-email'); }} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Email addresses</div>
                      <span className={`font-semibold ${subTextClass}`}>{userEmail} →</span>
                    </div>
                    {activeProfileEditRow === 'edit-email' && (
                      <form onSubmit={handleUpdateEmail} className={`mt-3 p-4 rounded-[16px] border text-xs space-y-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                        {securityError && <p className="text-rose-500 font-semibold">{securityError}</p>}
                        <div className="flex gap-2">
                          <input type="email" required value={userEmail} onChange={(e) => setUserEmail(e.target.value)} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                          <button type="submit" className={`rounded-[12px] px-4 py-2.5 text-xs font-semibold text-white ${actionBtnClass}`}>Save</button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Phone Update Row */}
                  <div className="py-3">
                    <div onClick={() => { setSecurityError(null); setActiveProfileEditRow(activeProfileEditRow === 'edit-phone' ? null : 'edit-phone'); }} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Phone numbers</div>
                      <span className={`font-semibold ${subTextClass}`}>{userPhone} →</span>
                    </div>
                    {activeProfileEditRow === 'edit-phone' && (
                      <form onSubmit={handleUpdatePhone} className={`mt-3 p-4 rounded-[16px] border text-xs space-y-2 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                        {securityError && <p className="text-rose-500 font-semibold">{securityError}</p>}
                        <div className="flex gap-2">
                          <input type="text" required value={userPhone} onChange={(e) => setUserPhone(e.target.value)} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                          <button type="submit" className={`rounded-[12px] px-4 py-2.5 text-xs font-semibold text-white ${actionBtnClass}`}>Save</button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Change Password Row */}
                  <div className="py-3">
                    <div onClick={() => { setPasswordError(null); setActiveProfileEditRow(activeProfileEditRow === 'edit-password' ? null : 'edit-password'); }} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Change password</div>
                      <span className={`font-semibold ${subTextClass}`}>{activeProfileEditRow === 'edit-password' ? '↓' : '→'}</span>
                    </div>

                    {activeProfileEditRow === 'edit-password' && (
                      <form onSubmit={handlePasswordChange} className={`mt-3 p-4 rounded-[16px] border text-xs space-y-3 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                        {passwordError && (
                          <div className="p-2.5 rounded-[10px] bg-rose-500/10 border border-rose-500/30 text-rose-600 font-semibold">
                            {passwordError}
                          </div>
                        )}
                        <div>
                          <label className={`block font-semibold mb-1 ${headingClass}`}>Current Password</label>
                          <input type="password" required placeholder="Enter current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                        </div>
                        <div>
                          <label className={`block font-semibold mb-1 ${headingClass}`}>New Password</label>
                          <input type="password" required placeholder="Min 8 chars (upper, lower, digit, special)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                        </div>
                        <div>
                          <label className={`block font-semibold mb-1 ${headingClass}`}>Confirm New Password</label>
                          <input type="password" required placeholder="Re-enter new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`} />
                        </div>
                        <div className="flex justify-end gap-2 pt-1">
                          <button type="button" onClick={() => { setPasswordError(null); setActiveProfileEditRow(null); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Cancel</button>
                          <button type="submit" disabled={isChangingPassword} className={`rounded-[12px] px-4 py-2 text-xs font-semibold transition ${actionBtnClass} disabled:opacity-50`}>
                            {isChangingPassword ? 'Updating...' : 'Update Password'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* 2FA Toggle Row */}
                  <div className="py-3">
                    <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'edit-2fa' ? null : 'edit-2fa')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Two-factor authentication</div>
                      <span className={`font-semibold ${subTextClass}`}>{twoFactorAuth} →</span>
                    </div>
                    {activeProfileEditRow === 'edit-2fa' && (
                      <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                        <button type="button" onClick={() => { setTwoFactorAuth('On'); setActiveProfileEditRow(null); triggerToast('2FA Enabled'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button>
                        <button type="button" onClick={() => { setTwoFactorAuth('Off'); setActiveProfileEditRow(null); triggerToast('2FA Disabled'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button>
                      </div>
                    )}
                  </div>

                </div>
              </div>
            )}

            {/* 3. VISIBILITY VIEW */}
            {activeTab === 'visibility' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Visibility of your profile & network</h3>
                  <div className={`divide-y text-xs ${dividerClass}`}>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'viewing-profiles' ? null : 'viewing-profiles')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Visibility when viewing other profiles</div><span className={`font-semibold ${subTextClass}`}>{profileViewingVisibility} →</span></div>
                      {activeProfileEditRow === 'viewing-profiles' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={profileViewingVisibility} onChange={(e) => { setProfileViewingVisibility(e.target.value); setActiveProfileEditRow(null); triggerToast('Viewing visibility saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Your name and headline</option><option>Anonymous member</option></select></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'page-visit-vis' ? null : 'page-visit-vis')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Page visit visibility</div><span className={`font-semibold ${subTextClass}`}>{pageVisitVisibility} →</span></div>
                      {activeProfileEditRow === 'page-visit-vis' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setPageVisitVisibility('On'); setActiveProfileEditRow(null); triggerToast('Page visit visibility turned ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setPageVisitVisibility('Off'); setActiveProfileEditRow(null); triggerToast('Page visit visibility turned OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Public profile settings</div><span className={subTextClass}>→</span></div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'profile-privacy' ? null : 'profile-privacy')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                        <div className="font-medium text-sm">Profile Privacy (Public vs Private)</div>
                        <span className={`font-semibold ${subTextClass}`}>{isProfilePrivate ? 'Private' : 'Public'} →</span>
                      </div>
                      {activeProfileEditRow === 'profile-privacy' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                          <button type="button" onClick={() => handleTogglePrivacy(false)} className={`rounded-[12px] px-4 py-2 text-xs font-bold ${!isProfilePrivate ? 'bg-blue-600 text-white shadow-sm' : isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>Public</button>
                          <button type="button" onClick={() => handleTogglePrivacy(true)} className={`rounded-[12px] px-4 py-2 text-xs font-bold ${isProfilePrivate ? 'bg-blue-600 text-white shadow-sm' : isDark ? 'bg-gray-700 text-gray-200 hover:bg-gray-600' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>Private</button>
                        </div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'edit-email-vis' ? null : 'edit-email-vis')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Email visibility</div><span className={`font-semibold ${subTextClass}`}>{emailVisibilityState} →</span></div>
                      {activeProfileEditRow === 'edit-email-vis' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={emailVisibilityState} onChange={(e) => { setEmailVisibilityState(e.target.value); setActiveProfileEditRow(null); triggerToast('Email visibility state updated'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Anyone</option><option>Only me</option></select></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'conn-vis' ? null : 'conn-vis')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Connection visibility</div><span className={`font-semibold ${subTextClass}`}>{connectionVisibilityState} →</span></div>
                      {activeProfileEditRow === 'conn-vis' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setConnectionVisibilityState('On'); setActiveProfileEditRow(null); triggerToast('Connection visibility turned ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setConnectionVisibilityState('Off'); setActiveProfileEditRow(null); triggerToast('Connection visibility turned OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'follow-vis' ? null : 'follow-vis')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Follow visibility</div><span className={`font-semibold ${subTextClass}`}>{followVisibilityState} →</span></div>
                      {activeProfileEditRow === 'follow-vis' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={followVisibilityState} onChange={(e) => { setFollowVisibilityState(e.target.value); setActiveProfileEditRow(null); triggerToast('Follow visibility saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Anyone</option><option>Only visible to me</option></select></div>
                      )}
                    </div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Last name visibility</div><span className={subTextClass}>→</span></div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'org-rep' ? null : 'org-rep')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Represent your organizations and interests</div><span className={`font-semibold ${subTextClass}`}>{organizationRepresentation} →</span></div>
                      {activeProfileEditRow === 'org-rep' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setOrganizationRepresentation('On'); setActiveProfileEditRow(null); triggerToast('Representation set to ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setOrganizationRepresentation('Off'); setActiveProfileEditRow(null); triggerToast('Representation set to OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'export-vis' ? null : 'export-vis')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Page owners exporting your data</div><span className={`font-semibold ${subTextClass}`}>{exportDataVisibility} →</span></div>
                      {activeProfileEditRow === 'export-vis' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setExportDataVisibility('On'); setActiveProfileEditRow(null); triggerToast('Export visibility set to ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setExportDataVisibility('Off'); setActiveProfileEditRow(null); triggerToast('Export visibility set to OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Off-IdeactraConnect visibility</div><span className={subTextClass}>→</span></div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'disc-email' ? null : 'disc-email')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Discoverability by email</div><span className={`font-semibold ${subTextClass}`}>{discoverByEmail} →</span></div>
                      {activeProfileEditRow === 'disc-email' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={discoverByEmail} onChange={(e) => { setDiscoverByEmail(e.target.value); setActiveProfileEditRow(null); triggerToast('Email discoverability saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Anyone</option><option>Connections only</option></select></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'disc-phone' ? null : 'disc-phone')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Discoverability by phone number</div><span className={`font-semibold ${subTextClass}`}>{discoverByPhone} →</span></div>
                      {activeProfileEditRow === 'disc-phone' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={discoverByPhone} onChange={(e) => { setDiscoverByPhone(e.target.value); setActiveProfileEditRow(null); triggerToast('Phone discoverability saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Anyone</option><option>Nobody</option></select></div>
                      )}
                    </div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Blocked members</div><span className={subTextClass}>→</span></div>
                  </div>
                </div>

                <div className="space-y-3 pt-3">
                  <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Visibility of your IdeactraConnect activity</h3>
                  <div className={`divide-y text-xs ${dividerClass}`}>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'active-status' ? null : 'active-status')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Manage active status</div><span className={`font-semibold ${subTextClass}`}>{activeStatusState} →</span></div>
                      {activeProfileEditRow === 'active-status' && (
                        <div className={`mt-3 p-4 rounded-[16px] border ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><select value={activeStatusState} onChange={(e) => { setActiveStatusState(e.target.value); setActiveProfileEditRow(null); triggerToast('Active status preference saved'); }} className={`w-full rounded-[12px] border p-2.5 text-xs font-medium outline-none ${inputBgClass}`}><option>Your Connections only</option><option>No one</option></select></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'share-updates' ? null : 'share-updates')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Share profile updates</div><span className={`font-semibold ${subTextClass}`}>{shareProfileUpdates} →</span></div>
                      {activeProfileEditRow === 'share-updates' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setShareProfileUpdates('On'); setActiveProfileEditRow(null); triggerToast('Profile update sharing ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setShareProfileUpdates('Off'); setActiveProfileEditRow(null); triggerToast('Profile update sharing OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'notify-news' ? null : 'notify-news')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Notify connections when you're in the news</div><span className={`font-semibold ${subTextClass}`}>{notifyInNews} →</span></div>
                      {activeProfileEditRow === 'notify-news' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setNotifyInNews('On'); setActiveProfileEditRow(null); triggerToast('News notifications turned ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setNotifyInNews('Off'); setActiveProfileEditRow(null); triggerToast('News notifications turned OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'mentions-tags' ? null : 'mentions-tags')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Mentions, Tags, and Collaborations</div><span className={`font-semibold ${subTextClass}`}>{mentionsTagsState} →</span></div>
                      {activeProfileEditRow === 'mentions-tags' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setMentionsTagsState('On'); setActiveProfileEditRow(null); triggerToast('Mentions and tags enabled'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setMentionsTagsState('Off'); setActiveProfileEditRow(null); triggerToast('Mentions and tags disabled'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Followers</div><span className={subTextClass}>→</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. DATA PRIVACY VIEW */}
            {activeTab === 'privacy' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>How IdeactraConnect uses your data</h3>
                  <div className={`divide-y text-xs ${dividerClass}`}>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Manage data permissions</div><span className={subTextClass}>→</span></div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Download your data</div><span className={subTextClass}>→</span></div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Clear search history</div><span className={subTextClass}>→</span></div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Personal demographic info</div><span className={subTextClass}>→</span></div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'academic-research' ? null : 'academic-research')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Policy and academic research</div><span className={`font-semibold ${subTextClass}`}>{academicResearch} →</span></div>
                      {activeProfileEditRow === 'academic-research' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setAcademicResearch('On'); setActiveProfileEditRow(null); triggerToast('Research permissions updated'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setAcademicResearch('Off'); setActiveProfileEditRow(null); triggerToast('Research permissions updated'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'ai-improvement' ? null : 'ai-improvement')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Data for Generative AI Improvement</div><span className={`font-semibold ${subTextClass}`}>{aiImprovement} →</span></div>
                      {activeProfileEditRow === 'ai-improvement' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setAiImprovement('On'); setActiveProfileEditRow(null); triggerToast('AI Training data ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setAiImprovement('Off'); setActiveProfileEditRow(null); triggerToast('AI Training data OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-3">
                  <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Who can reach you</h3>
                  <div className={`divide-y text-xs ${dividerClass}`}>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Invitations to connect</div><span className={subTextClass}>→</span></div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Invitations from your network</div><span className={subTextClass}>→</span></div>
                    <div className={`py-3.5 flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Messages you receive</div><span className={subTextClass}>→</span></div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'research-inv' ? null : 'research-inv')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Research invitations</div><span className={`font-semibold ${subTextClass}`}>{researchInvitations} →</span></div>
                      {activeProfileEditRow === 'research-inv' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setResearchInvitations('On'); setActiveProfileEditRow(null); triggerToast('Research invitations allowed'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setResearchInvitations('Off'); setActiveProfileEditRow(null); triggerToast('Research invitations disabled'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'marketing-em' ? null : 'marketing-em')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">IdeactraConnect marketing emails and promotions</div><span className={`font-semibold ${subTextClass}`}>{marketingEmails} →</span></div>
                      {activeProfileEditRow === 'marketing-em' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setMarketingEmails('On'); setActiveProfileEditRow(null); triggerToast('Marketing emails turned ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setMarketingEmails('Off'); setActiveProfileEditRow(null); triggerToast('Marketing emails turned OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                    <div className="py-3">
                      <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'recruiter-cl' ? null : 'recruiter-cl')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}><div className="font-medium text-sm">Recruiter calls</div><span className={`font-semibold ${subTextClass}`}>{recruiterCalls} →</span></div>
                      {activeProfileEditRow === 'recruiter-cl' && (
                        <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setRecruiterCalls('On'); setActiveProfileEditRow(null); triggerToast('Recruiter outreach allowed'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setRecruiterCalls('Off'); setActiveProfileEditRow(null); triggerToast('Recruiter outreach paused'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 5. ADVERTISING DATA VIEW */}
            {activeTab === 'advertising' && (
              <div className="space-y-3">
                <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Profile data</h3>
                <div className={`divide-y text-xs ${dividerClass}`}>
                  <div className="py-3">
                    <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'ads-conn' ? null : 'ads-conn')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Connections</div>
                      <span className={`font-semibold ${subTextClass}`}>{adsConnections} →</span>
                    </div>
                    {activeProfileEditRow === 'ads-conn' && (
                      <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setAdsConnections('On'); setActiveProfileEditRow(null); triggerToast('Ad data: Connections ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setAdsConnections('Off'); setActiveProfileEditRow(null); triggerToast('Ad data: Connections OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                    )}
                  </div>

                  <div className="py-3">
                    <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'ads-comp' ? null : 'ads-comp')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Companies you follow</div>
                      <span className={`font-semibold ${subTextClass}`}>{adsCompanies} →</span>
                    </div>
                    {activeProfileEditRow === 'ads-comp' && (
                      <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setAdsCompanies('On'); setActiveProfileEditRow(null); triggerToast('Ad data: Companies ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setAdsCompanies('Off'); setActiveProfileEditRow(null); triggerToast('Ad data: Companies OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                    )}
                  </div>

                  <div className="py-3">
                    <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === 'ads-group' ? null : 'ads-group')} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                      <div className="font-medium text-sm">Groups</div>
                      <span className={`font-semibold ${subTextClass}`}>{adsGroups} →</span>
                    </div>
                    {activeProfileEditRow === 'ads-group' && (
                      <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}><button type="button" onClick={() => { setAdsGroups('On'); setActiveProfileEditRow(null); triggerToast('Ad data: Groups ON'); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button><button type="button" onClick={() => { setAdsGroups('Off'); setActiveProfileEditRow(null); triggerToast('Ad data: Groups OFF'); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button></div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 6. NOTIFICATIONS VIEW */}
            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <div className="space-y-3">
                  <h3 className={`font-semibold text-sm mb-3 ${headingClass}`}>Notifications you receive</h3>
                  <div className={`divide-y text-xs ${dividerClass}`}>
                    {[
                      { label: 'Searching for a job', state: notifJobSearch, setter: setNotifJobSearch, id: 'n-job' },
                      { label: 'Hiring someone', state: notifHiring, setter: setNotifHiring, id: 'n-hire' },
                      { label: 'Connecting with others', state: notifConnecting, setter: setNotifConnecting, id: 'n-conn' },
                      { label: 'Network catch-up updates', state: notifNetworkCatchUp, setter: setNotifNetworkCatchUp, id: 'n-catch' },
                      { label: 'Posting and commenting', state: notifPostingComment, setter: setNotifPostingComment, id: 'n-post' },
                      { label: 'Messaging', state: notifMessaging, setter: setNotifMessaging, id: 'n-msg' },
                      { label: 'Groups', state: notifGroups, setter: setNotifGroups, id: 'n-group' },
                      { label: 'Pages', state: notifPages, setter: setNotifPages, id: 'n-page' },
                      { label: 'Attending events', state: notifEvents, setter: setNotifEvents, id: 'n-event' },
                      { label: 'News and reports', state: notifNewsReports, setter: setNotifNewsReports, id: 'n-news' },
                      { label: 'Updating your profile', state: notifUpdatingProfile, setter: setNotifUpdatingProfile, id: 'n-profile' },
                      { label: 'Verifications', state: notifVerifications, setter: setNotifVerifications, id: 'n-verify' }
                    ].map((row) => (
                      <div className="py-3" key={row.id}>
                        <div onClick={() => setActiveProfileEditRow(activeProfileEditRow === row.id ? null : row.id)} className={`flex justify-between items-center cursor-pointer px-4 py-3 rounded-[16px] transition ${rowHoverClass}`}>
                          <div className="font-medium text-sm">{row.label}</div>
                          <span className={`font-semibold ${subTextClass}`}>{row.state} →</span>
                        </div>
                        {activeProfileEditRow === row.id && (
                          <div className={`mt-3 p-4 rounded-[16px] border flex gap-2 justify-end ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-50 border-slate-200'}`}>
                            <button type="button" onClick={() => { row.setter('On'); setActiveProfileEditRow(null); triggerToast(`${row.label} set to ON`); }} className={`rounded-[12px] px-4 py-2 text-xs font-bold text-white ${actionBtnClass}`}>On</button>
                            <button type="button" onClick={() => { row.setter('Off'); setActiveProfileEditRow(null); triggerToast(`${row.label} set to OFF`); }} className={`rounded-[12px] border px-4 py-2 text-xs font-semibold transition ${isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-700' : 'border-slate-200 text-slate-600 hover:bg-slate-100'}`}>Off</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Footer Navigation */}
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-[11px] pt-8 pb-12 border-t border-slate-200 dark:border-gray-700 max-w-4xl mx-auto">
        {footers.map(item => (
          <span key={item.id} onClick={() => openLegalModal(item.id)} className={`hover:underline cursor-pointer transition-colors font-semibold ${isDark ? 'text-gray-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'}`}>{item.label}</span>
        ))}
        <span className={`font-bold ml-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>IdeactraConnect <span className="bg-[#0B1736] text-white px-1.5 py-0.5 rounded-[6px] text-[9px] font-mono">App</span></span>
      </div>

      {/* Compliance Legal Popout Modal Overlay */}
      {isModalOpen && modalData && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`w-full max-w-2xl rounded-[32px] shadow-2xl overflow-hidden border p-6 flex flex-col max-h-[85vh] transition-all ${cardBgClass}`}>
            <div className={`flex items-start justify-between border-b pb-3 mb-4 ${dividerClass}`}>
              <div>
                <h2 className={`text-base font-extrabold tracking-tight ${headingClass}`}>{modalData.title}</h2>
                <p className={`text-[11px] mt-0.5 font-medium ${subTextClass}`}>{modalData.lastUpdated}</p>
              </div>
              <button type="button" onClick={() => setIsModalOpen(false)} className={`text-xl font-bold focus:outline-none ${subTextClass} hover:${headingClass}`}>×</button>
            </div>
            <div className="overflow-y-auto space-y-4 pr-1 text-xs leading-relaxed">
              <p className={`italic text-xs p-4 rounded-[16px] border font-medium ${isDark ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>{modalData.introduction}</p>
              {modalData.sections?.map((section, idx) => (
                <div key={idx} className="space-y-1 pt-1">
                  <h4 className={`font-extrabold text-xs uppercase tracking-wide ${headingClass}`}>{section.heading}</h4>
                  <p className={`text-xs font-medium ${subTextClass}`}>{section.body}</p>
                </div>
              ))}
            </div>
            <div className={`border-t pt-4 mt-5 flex justify-end ${dividerClass}`}>
              <button type="button" onClick={() => setIsModalOpen(false)} className={`rounded-[12px] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition ${actionBtnClass}`}>Close View</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}