// =============================================================================
// src/services/api.js
// Reusable Axios client — pre-configured for the IdeactraConnect backend.
//
// Features:
//   • Base URL set to the FastAPI backend
//   • Request interceptor: injects Authorization: Bearer <token> automatically
//   • Response interceptor: handles 401 errors cleanly without abrupt redirects
// =============================================================================

import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL;
console.log("BASE_URL =", BASE_URL);

// ---------------------------------------------------------------------------
// Axios instance
// ---------------------------------------------------------------------------
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

// ---------------------------------------------------------------------------
// Request Interceptor — auto-inject Authorization header
// ---------------------------------------------------------------------------
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---------------------------------------------------------------------------
// Response Interceptor — handle expired/invalid tokens globally
// ---------------------------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.error('api.js: GLOBAL 401 UNAUTHORIZED ERROR detected on endpoint:', error.config?.url);
      console.error('api.js: Response headers:', error.response?.headers);
      console.error('api.js: Response data:', error.response?.data);
      // Do NOT silently logout or redirect here to prevent erasing session logs
    }
    return Promise.reject(error);
  }
);

export default api;

// ---------------------------------------------------------------------------
// Media URL helper — single source of truth for resolving profile_picture /
// avatar values (relative backend paths, or absolute URLs) to a usable <img src>
// ---------------------------------------------------------------------------
const LOCAL_HOST_URL = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i;

// Some accounts have a stale absolute dev URL saved in profile_picture from local
// testing; rewrite it to BASE_URL instead of trusting it verbatim.
export const resolveMediaUrl = (path) => {
  if (!path) return '';
  if (LOCAL_HOST_URL.test(path)) return path.replace(LOCAL_HOST_URL, BASE_URL);
  if (path.startsWith('http') || path.startsWith('data:') || path.startsWith('blob:')) return path;
  return `${BASE_URL}${path}`;
};

// ---------------------------------------------------------------------------
// Authentication utility helpers
// ---------------------------------------------------------------------------

/** Save JWT token to localStorage */
export const saveToken = (token) => {
  localStorage.setItem('token', token);
};

/** Get JWT token from localStorage */
export const getToken = () => localStorage.getItem('token');

/** Remove token and clear auth state */
export const removeToken = () => {
  localStorage.removeItem('token');
};

/** Returns true if a token is currently stored */
export const isAuthenticated = () => !!getToken();