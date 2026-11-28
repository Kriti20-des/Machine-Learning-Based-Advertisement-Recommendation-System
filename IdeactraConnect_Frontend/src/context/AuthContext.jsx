// =============================================================================
// src/context/AuthContext.jsx
// Global authentication state and helpers for the entire application.
// =============================================================================

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api, { saveToken, getToken, removeToken } from '../services/api';
import { getAvatarUrl } from '../services/utils'; 

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------
const AuthContext = createContext(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------
export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true); // true on initial mount (checking stored token)
  const [error, setError]     = useState(null);

  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);
  const [wsStatus, setWsStatus] = useState('disconnected');
  const [toast, setToast] = useState(null);

  // ── Profile stats — single source of truth for sidebar + profile card ──────
  // Stores: profile_views, connections_count, followers_count, following_count
  // Used by: UserProfileCard (home sidebar), ProfilePage, AnalyticsSummaryCard
  const [profileStats, setProfileStats] = useState({
    profile_views: 0,
    connections_count: 0,
    followers_count: 0,
    following_count: 0,
  });

  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);

  // Helper to check dark theme mode status
  const isDark = typeof window !== 'undefined' 
    ? (
        localStorage.getItem('ideactraconnect_theme') === 'on' || 
        localStorage.getItem('ideactra_theme') === 'on' || 
        document.documentElement.classList.contains('dark')
      ) 
    : false;

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Helper to normalize user verification keys so UI stays perfectly synced
  const normalizeUserData = (userData) => {
    if (!userData) return null;
    const vStatus = userData.verification_status || userData.verificationStatus || '';
    return {
      ...userData,
      verification_status: vStatus,
      verificationStatus: vStatus,
    };
  };

  // -------------------------------------------------------------------------
  // fetchUserProfile — calls GET /auth/me to hydrate the user from the token
  // -------------------------------------------------------------------------
  const fetchUserProfile = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) {
        setUser(null);
        setLoading(false);
        return null;
      }
      const response = await api.get('/auth/me');
      const normalized = normalizeUserData(response.data);
      setUser(normalized);
      setLoading(false);
      return normalized;
    } catch (err) {
      console.error('AuthContext: Failed to fetch /auth/me profile:', err);
      setUser(null);
      setLoading(false);
      return null;
    }
  }, []);

  // Helper to manually update user fields instantly (e.g. after profile edit/settings change)
  const updateUser = useCallback((updatedFields) => {
    setUser(prev => {
      if (!prev) return normalizeUserData(updatedFields);
      const nextUser = { ...prev, ...updatedFields };
      return normalizeUserData(nextUser);
    });
  }, []);

  // Fetch profile stats from /profile/me and store in context.
  // Call this after: login, follow/unfollow, connect/disconnect, profile update.
  const refreshProfileStats = useCallback(async () => {
    try {
      const response = await api.get('/profile/me');
      const data = response.data || {};
      setProfileStats({
        profile_views:     data.profile_views     || 0,
        connections_count: data.connections_count || 0,
        followers_count:   data.followers_count   || 0,
        following_count:   data.following_count   || 0,
      });
    } catch (err) {
      console.error('AuthContext: refreshProfileStats() failed:', err);
    }
  }, []);

  const fetchUnreadCounts = useCallback(async () => {
    try {
      const [msgRes, notifRes] = await Promise.all([
        api.get('/chat/unread/count'),
        api.get('/notifications/unread/count')
      ]);
      setUnreadMessagesCount(msgRes.data.unread_count);
      setUnreadNotificationsCount(notifRes.data.unread_count);
    } catch (err) {
      console.error("AuthContext: Failed to fetch unread counts:", err);
    }
  }, []);

  const connectWebSocket = useCallback((uId) => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    const token = getToken();
    if (!token) return;

    const apiURL = import.meta.env.VITE_API_URL;
    
    let wsUrl = '';
    if (import.meta.env.VITE_WS_URL) {
      const cleanHost = import.meta.env.VITE_WS_URL.replace(/^wss?:\/\//, '');
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      wsUrl = `${wsProto}//${cleanHost}/chat/ws/chat/${uId}?token=${token}`;
    } else {
      const isAbsolute = apiURL.startsWith('http://') || apiURL.startsWith('https://');
      const wsProto = isAbsolute
        ? (apiURL.startsWith('https:') ? 'wss:' : 'ws:')
        : (window.location.protocol === 'https:' ? 'wss:' : 'ws:');
      let hostPort = isAbsolute
        ? apiURL.replace(/^https?:\/\//, '')
        : window.location.host;
      if (hostPort.startsWith('localhost')) {
        hostPort = hostPort.replace('localhost', '127.0.0.1');
      }
      wsUrl = `${wsProto}//${hostPort}/chat/ws/chat/${uId}?token=${token}`;
    }

    setWsStatus(reconnectAttemptsRef.current > 0 ? 'reconnecting' : 'connecting');
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      reconnectAttemptsRef.current = 0;
      setWsStatus('connected');
      fetchUnreadCounts();
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        window.dispatchEvent(new CustomEvent('ws-message', { detail: data }));

        if (data.type === 'message') {
          if (String(data.sender_id) !== String(uId)) {
            setUnreadMessagesCount(prev => prev + 1);
          }
        } else if (data.type === 'notification') {
          setUnreadNotificationsCount(prev => prev + 1);
          setToast({
            title: 'Notification',
            content: data.data.content,
            sender: data.data.sender,
            type: data.data.type
          });
        }
      } catch (err) {
        console.error("[Global WS] Error parsing message:", err);
      }
    };

    ws.onclose = () => {
      setWsStatus('disconnected');
      if (getToken()) {
        const backoffDelay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
        reconnectAttemptsRef.current += 1;
        reconnectTimeoutRef.current = setTimeout(() => {
          connectWebSocket(uId);
        }, backoffDelay);
      }
    };

    ws.onerror = (err) => {
      console.error("[Global WS] Error:", err);
      setWsStatus('disconnected');
      ws.close();
    };
  }, [fetchUnreadCounts]);

  useEffect(() => {
    if (user?.id) {
      connectWebSocket(user.id);
      fetchUnreadCounts();
    } else {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      setUnreadMessagesCount(0);
      setUnreadNotificationsCount(0);
    }
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [user?.id, connectWebSocket, fetchUnreadCounts]);

  useEffect(() => {
    const token = getToken();
    if (token) {
      fetchUserProfile().then(() => refreshProfileStats());
    } else {
      setLoading(false);
    }
  }, [fetchUserProfile, refreshProfileStats]);

  const login = async (email, password) => {
    setError(null);
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { access_token } = response.data;
      saveToken(access_token);
      const profile = await fetchUserProfile();
      await refreshProfileStats();
      return { success: true, user: profile };
    } catch (err) {
      console.error('AuthContext: login() failed:', err);
      let message = 'Login failed. Please check your credentials.';
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
      }
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const register = async (fullName, email, password) => {
    setError(null);
    setLoading(true);
    try {
      const payload = { full_name: fullName, email, password };
      await api.post('/auth/register', payload);
      return { success: true };
    } catch (err) {
      console.error('AuthContext: register() failed:', err);
      let message = 'Registration failed. Please try again.';
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail)) {
        message = detail.map(d => `${d.loc.join('.')}: ${d.msg}`).join(', ');
      }
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeToken();
    setUser(null);
    setError(null);
  };

  const setUserFromToken = useCallback(async (token) => {
    saveToken(token);
    setLoading(true);
    const profile = await fetchUserProfile();
    setLoading(false);
    return profile;
  }, [fetchUserProfile]);

  const sendJsonMessage = useCallback((data) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      return true;
    }
    return false;
  }, []);

  const value = {
    user,
    loading,
    error,
    setError,
    login,
    register,
    logout,
    updateUser,
    fetchUserProfile,
    setUserFromToken,
    isAuthenticated: !!user,
    unreadMessagesCount,
    setUnreadMessagesCount,
    unreadNotificationsCount,
    setUnreadNotificationsCount,
    fetchUnreadCounts,
    sendJsonMessage,
    wsStatus,
    // ── Profile stats — single source of truth ──────────────────────────────
    profileStats,
    refreshProfileStats,
  };

  const toastBgClass = isDark
    ? 'border-gray-700 bg-[#1b1f23]/95 text-white'
    : 'border-slate-200 bg-white/95 text-slate-900';

  const avatarBorderClass = isDark ? 'border-gray-700' : 'border-slate-100';
  const toastSubTextClass = isDark ? 'text-gray-300' : 'text-slate-700';
  const toastCloseBtnClass = isDark
    ? 'text-gray-400 hover:text-white hover:bg-gray-800'
    : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100';

  return (
    <AuthContext.Provider value={value}>
      {children}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-[9999] flex max-w-sm w-full items-start gap-3.5 rounded-2xl border backdrop-blur-md p-4 shadow-2xl transition-all duration-300 ${toastBgClass}`}>
          <div className="relative shrink-0">
            {toast.sender?.profile_picture ? (
              <img
                src={getAvatarUrl(toast.sender.profile_picture)}
                alt=""
                className={`h-10 w-10 rounded-full object-cover border ${avatarBorderClass}`}
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-[#0b1736] flex items-center justify-center text-white text-[10px] font-bold">
                {toast.sender?.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2) || 'SYS'}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 py-0.5">
            <p className={`text-xs font-bold mb-0.5 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {toast.type === 'message' ? '🆕 New Message' : '🔔 Notification'}
            </p>
            <p className={`text-xs leading-normal font-medium ${toastSubTextClass}`}>
              {toast.content}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className={`transition shrink-0 p-1 rounded-full text-xs font-bold ${toastCloseBtnClass}`}
          >
            ✕
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return context;
}