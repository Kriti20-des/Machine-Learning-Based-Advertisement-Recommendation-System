// =============================================================================
// src/services/settingsService.js
// Service layer for handling user settings and profile synchronization.
// =============================================================================

import api from './api';

const STORAGE_KEY = 'ideactraconnect_user_settings';

// Generic fallbacks (No personal details hardcoded)
const defaultUserData = {
  name: "Jane Doe",
  location: "San Francisco, CA",
  industry: "Technology",
  gender: "Prefer not to say",
  verificationStatus: "Verified Standard Professional",
  email: "user@example.com",
  phone: "+1 (555) 019-2834",
  twoFactor: false,
  feedPreference: "Most relevant posts (Recommended)",
  language: "English",
  contentLanguage: "English",
  autoplayVideos: "On",
  soundEffects: "On",
  photoVisibility: "All IdeactraConnect members",
  isPrivate: false
};

export const settingsService = {
  // 1. Fetch user profile & settings from backend with fallback
  getUserSettings: async () => {
    try {
      const response = await api.get("/auth/me")
      const user = response.data;
      
      const formattedData = {
        name: user.full_name || defaultUserData.name,
        email: user.email || defaultUserData.email,
        phone: user.phone || defaultUserData.phone,
        location: user.location || defaultUserData.location,
        industry: user.industry || defaultUserData.industry,
        gender: user.gender || defaultUserData.gender,
        verificationStatus: defaultUserData.verificationStatus,
        language: defaultUserData.language,
        contentLanguage: defaultUserData.contentLanguage,
        autoplayVideos: defaultUserData.autoplayVideos,
        soundEffects: defaultUserData.soundEffects,
        photoVisibility: defaultUserData.photoVisibility,
        isPrivate: user.is_private !== undefined ? user.is_private : defaultUserData.isPrivate
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(formattedData));
      return { success: true, data: formattedData };
    } catch (err) {
      console.warn("Backend offline or unauthenticated, returning local cached settings", err);
      const cached = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultUserData;
      return { success: true, data: cached };
    }
  },

  // 2. Persist profile updates (Name, Location, Gender, Industry, Phone) to DB
  updateProfileInformation: async (updatedFields) => {
    try {
      // Map frontend fields to backend SQLAlchemy User model columns
      const payload = {};
      if (updatedFields.name) payload.full_name = updatedFields.name;
      if (updatedFields.location) payload.location = updatedFields.location;
      if (updatedFields.industry) payload.industry = updatedFields.industry;
      if (updatedFields.gender) payload.gender = updatedFields.gender;
      if (updatedFields.phone) payload.phone = updatedFields.phone;
      if (updatedFields.email) payload.email = updatedFields.email;
      if (updatedFields.isPrivate !== undefined) payload.is_private = updatedFields.isPrivate;

      const response = await api.put("/auth/me", payload);
      
      // Keep local cache synced
      const currentData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultUserData;
      const newData = { ...currentData, ...updatedFields };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));

      return { success: true, message: "Settings saved successfully.", data: response.data };
    } catch (err) {
      console.error("Failed to persist settings to backend:", err);
      // Optimistic local update fallback
      const currentData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || defaultUserData;
      const newData = { ...currentData, ...updatedFields };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
      return { success: true, message: "Saved locally.", data: newData };
    }
  }
};