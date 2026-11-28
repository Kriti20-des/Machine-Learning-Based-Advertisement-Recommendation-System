import React, { createContext, useContext, useState, useEffect } from 'react';
import { settingsService } from '../services/settingsService';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('ideactraconnect_theme') || 'off';
  });

  // Default fallback state (Scrubbed neutral values)
  const [profileData, setProfileData] = useState({
    name: "Jane Doe",
    full_name: "Jane Doe",
    location: "San Francisco, CA",
    industry: "Technology",
    gender: "Prefer not to say",
    verificationStatus: "Verified Standard Professional",
    verification_status: "Verified Standard Professional",
    email: "user@example.com",
    phone: "",
    is_private: false
  });

  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  // Sync Tailwind HTML root element class when themeMode changes
  useEffect(() => {
    if (themeMode === 'on') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  // Load user settings on app mount
  useEffect(() => {
    settingsService.getUserSettings().then((response) => {
      if (response && response.success && response.data) {
        setProfileData((prev) => ({
          ...prev,
          ...response.data,
          name: response.data.name || response.data.full_name || prev.name,
          full_name: response.data.full_name || response.data.name || prev.full_name,
          verificationStatus: response.data.verificationStatus || response.data.verification_status || prev.verificationStatus,
          verification_status: response.data.verification_status || response.data.verificationStatus || prev.verification_status,
          is_private: response.data.isPrivate !== undefined ? response.data.isPrivate : response.data.is_private !== undefined ? response.data.is_private : prev.is_private
        }));
      }
      setIsLoadingProfile(false);
    }).catch((err) => {
      console.error('[AppContext] Error loading user settings:', err);
      setIsLoadingProfile(false);
    });
  }, []);

  const toggleTheme = (newMode) => {
    const targetMode = newMode !== undefined ? newMode : (themeMode === 'on' ? 'off' : 'on');
    setThemeMode(targetMode);
    localStorage.setItem('ideactraconnect_theme', targetMode);
  };

  // Global Profile Update Handler — persists changes across the entire application
  const updateGlobalProfile = async (updates) => {
    try {
      const response = await settingsService.updateProfileInformation(updates);
      
      const newMergedData = {
        ...(response?.data || updates),
        name: updates.name || updates.full_name || profileData.name,
        full_name: updates.full_name || updates.name || profileData.full_name,
        verificationStatus: updates.verificationStatus || updates.verification_status || profileData.verificationStatus,
        verification_status: updates.verification_status || updates.verificationStatus || profileData.verification_status,
        location: updates.location || profileData.location,
        industry: updates.industry || profileData.industry,
        gender: updates.gender || profileData.gender,
        email: updates.email || profileData.email,
        phone: updates.phone || profileData.phone,
        is_private: updates.is_private !== undefined ? updates.is_private : updates.isPrivate !== undefined ? updates.isPrivate : profileData.is_private
      };

      setProfileData(newMergedData);
      return response;
    } catch (err) {
      console.error('[AppContext] Error updating global profile:', err);
      // Fallback local context update so UI doesn't revert
      setProfileData((prev) => ({
        ...prev,
        ...updates
      }));
    }
  };

  const isDark = themeMode === 'on';

  const value = {
    themeMode,
    setThemeMode: toggleTheme,
    isDark,
    profileData: profileData || {}, // Guaranteed non-null object fallback
    setProfileData,
    updateGlobalProfile,
    isLoadingProfile
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}