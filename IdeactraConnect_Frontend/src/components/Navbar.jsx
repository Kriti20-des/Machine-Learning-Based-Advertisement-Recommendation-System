import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Home,
  Users,
  FolderKanban,
  Briefcase,
  MessageCircle,
  Bell,
  ChevronDown,
  User,
  PenLine,
  Settings,
  LogOut,
  Pencil,
  Sparkles,
  Megaphone,
} from 'lucide-react';
import ProfileAvatar from './profile/ProfileAvatar';
import { useAuth } from '../context/AuthContext';
import api, { resolveMediaUrl } from '../services/api';
import CareerChatbot from './CareerChatbot';
// 🌐 Import Global App Context safely
import { useApp } from '../context/AppContext';

function NavItem({ icon: Icon, label, onClick, active = false, badge = 0, isDark = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex flex-col items-center gap-1 px-2 py-1.5 transition sm:px-3 ${
        active 
          ? (isDark ? 'text-white font-bold' : 'text-slate-950 font-bold') 
          : (isDark ? 'text-gray-400 hover:text-white' : 'text-slate-600 hover:text-slate-950')
      }`}
    >
      <div className="relative">
        <Icon className="h-5.5 w-5.5 transition-transform duration-200 hover:scale-105" />
        {badge > 0 && (
          <span className="absolute -right-2 -top-1.5 flex h-4.5 w-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#df2020] text-[9px] font-extrabold text-white ring-2 ring-white animate-pulse shadow-md">
            {badge}
          </span>
        )}
      </div>
      <span className="text-[10.5px] font-bold uppercase tracking-[0.04em] mt-0.5">{label}</span>
    </button>
  );
}

function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuth();
  const { isDark, profileData } = useApp();
  const dropdownRef = useRef(null);

  const activeName = user?.full_name || profileData?.name || profileData?.full_name || 'User';

  const verificationStatus = user?.verification_status || profileData?.verificationStatus || profileData?.verification_status || '';
  const isVerified = verificationStatus.includes("Verified");
  const isPremiumVerified = verificationStatus.includes("Premium");

  const firstName = activeName.split(' ')[0] || 'Me';

  const initials = activeName
    ? activeName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/login');
  };

  const menuItems = [
    { label: 'View Profile', icon: User,    action: () => navigate('/profile') },
    { label: 'Dashboard',    icon: Home,    action: () => navigate('/') },
    { label: 'Settings',     icon: Settings,   action: () => navigate('/settings') },
    { label: 'My Posts',     icon: PenLine,    action: () => navigate('/profile') },
    { label: 'Hire With AI',      icon: Sparkles,   action: () => navigate('/hire-with-ai') },
  ];

  const isProfileActive = location.pathname === '/profile';

  const dropdownBg = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const itemHoverClass = isDark ? 'hover:bg-gray-800 text-gray-200' : 'hover:bg-slate-50 text-slate-900';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-200';

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Toggle profile menu"
        className={`flex items-center gap-1.5 pl-2 pr-2 py-1.5 rounded-full transition ${
          isDark ? 'hover:bg-gray-800' : 'hover:bg-slate-100'
        } focus:outline-none focus:ring-2 focus:ring-slate-900/10 ${
          isProfileActive ? 'ring-2 ring-slate-900 ring-offset-2' : ''
        } ${isOpen ? (isDark ? 'bg-gray-800' : 'bg-slate-100') : ''}`}
      >
        {user?.profile_picture ? (
          <img
            src={resolveMediaUrl(user.profile_picture)}
            alt={activeName}
            className={`h-8 w-8 rounded-full object-cover border ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
          />
        ) : (
          <div className="h-8 w-8 rounded-full bg-[#0B1736] flex items-center justify-center shadow-sm">
            <span className="text-white text-xs font-bold">{initials}</span>
          </div>
        )}
        <span className={`hidden text-sm font-bold sm:inline ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {firstName}
        </span>

        {isVerified && (
          <svg 
            className={`w-3.5 h-3.5 hidden sm:inline-block ${
              isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"
            }`} 
            viewBox="0 0 24 24"
            title={verificationStatus}
          >
            <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        )}

        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className={`absolute right-0 top-full z-50 mt-2 w-64 rounded-[28px] border shadow-xl animate-dropdown p-2 ${dropdownBg}`}>
          <div className={`border-b p-4 ${borderDividerClass}`}>
            <div className="flex items-center gap-3">
              {user?.profile_picture ? (
                <img
                  src={resolveMediaUrl(user.profile_picture)}
                  alt={activeName}
                  className={`h-12 w-12 rounded-full object-cover border ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
                />
              ) : (
                <div className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center shrink-0 shadow-sm">
                  <span className="text-white text-sm font-bold">{initials}</span>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1 flex-wrap">
                  <p className={`truncate font-bold text-sm ${isDark ? 'text-white' : 'text-slate-900'}`}>{activeName}</p>
                  
                  {isVerified && (
                    <svg 
                      className={`w-4 h-4 shrink-0 ${
                        isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"
                      }`} 
                      viewBox="0 0 24 24"
                      title={verificationStatus}
                    >
                      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                    </svg>
                  )}
                </div>
                <p className={`truncate text-xs font-medium ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{user?.email || profileData?.email || ''}</p>
              </div>
            </div>
          </div>

          <div className="py-2 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    if (item.action) item.action();
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-3 rounded-[16px] text-xs font-bold transition ${itemHoverClass}`}
                >
                  <Icon className="h-4 w-4 text-slate-400" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className={`border-t pt-2 mt-1 ${borderDividerClass}`}>
            <button
              type="button"
              onClick={handleLogout}
              className={`flex w-full items-center gap-3 rounded-[16px] px-4 py-3 text-xs font-bold text-red-600 transition ${
                isDark ? 'hover:bg-rose-950/40 hover:text-rose-400' : 'hover:bg-red-50 hover:text-red-700'
              }`}
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { isDark } = useApp();

  const [connectedMap, setConnectedMap] = useState({});
  const [followingMap, setFollowingMap] = useState({});

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    let isCurrentRequest = true;
    const handler = setTimeout(async () => {
      try {
        const response = await api.get(`/users/search?q=${encodeURIComponent(q)}`);
        const serverResults = response.data?.results || [];

        const mapped = serverResults.map(item => ({
          id: item.id,
          full_name: item.full_name,
          username: item.username,
          profile_picture: item.profile_picture || item.profile_image,
          headline: item.headline || 'IdeactraConnect Member',
          skills: item.skills || []
        }));

        if (!isCurrentRequest) return;

        setResults(mapped);
        setIsOpen(true);

        if (mapped.length > 0) {
          try {
            const statusPromises = mapped.map(async (item) => {
              try {
                const [statusRes, followRes] = await Promise.all([
                  api.get(`/connections/status/${item.id}`),
                  api.get(`/follow/status/${item.id}`)
                ]);
                return {
                  id: item.id,
                  connectionStatus: statusRes.data?.status || 'none',
                  isFollowing: followRes.data?.is_following || false
                };
              } catch (e) {
                return { id: item.id, connectionStatus: 'none', isFollowing: false };
              }
            });
            const statuses = await Promise.all(statusPromises);
            if (!isCurrentRequest) return;
            const newConnectedMap = {};
            const newFollowingMap = {};
            statuses.forEach(s => {
              let state = 'none';
              if (s.connectionStatus === 'connected') state = 'connected';
              else if (s.connectionStatus === 'pending_sent' || s.connectionStatus === 'pending_received') state = 'pending';
              
              newConnectedMap[s.id] = state;
              newFollowingMap[s.id] = s.isFollowing;
            });
            setConnectedMap(prev => ({ ...prev, ...newConnectedMap }));
            setFollowingMap(prev => ({ ...prev, ...newFollowingMap }));
          } catch (statusErr) {
            if (!isCurrentRequest) return;
            console.error("Navbar Search: Failed to load connection/follow status for search results:", statusErr);
          }
        }
      } catch (err) {
        if (!isCurrentRequest) return;
        console.error("Navbar Search: Failed to search users:", err);
      } finally {
        if (isCurrentRequest) {
          setLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(handler);
      isCurrentRequest = false;
    };
  }, [query]);

  const handleSelectUser = (userId) => {
    setQuery('');
    setIsOpen(false);
    navigate(`/profile/${userId}`);
  };

  const handleConnect = async (e, userId) => {
    e.stopPropagation();
    const connState = connectedMap[userId] || 'none';
    try {
      if (connState === 'none') {
        await api.post(`/connections/request/${userId}`);
        setConnectedMap(prev => ({ ...prev, [userId]: 'pending' }));
      } else if (connState === 'pending' || connState === 'connected') {
        await api.delete(`/connections/remove/${userId}`);
        setConnectedMap(prev => ({ ...prev, [userId]: 'none' }));
      }
    } catch (err) {
      console.error("Failed to connect/remove connection:", err);
    }
  };

  const handleFollow = async (e, userId) => {
    e.stopPropagation();
    const followState = followingMap[userId] || false;
    try {
      if (followState) {
        await api.delete(`/follow/${userId}`);
        setFollowingMap(prev => ({ ...prev, [userId]: false }));
      } else {
        await api.post(`/follow/${userId}`);
        setFollowingMap(prev => ({ ...prev, [userId]: true }));
      }
    } catch (err) {
      console.error("Failed to follow/unfollow:", err);
    }
  };

  const handleMessage = (e, userId) => {
    e.stopPropagation();
    setQuery('');
    setIsOpen(false);
    navigate(`/messaging?userId=${userId}`);
  };

  const searchInputBg = isDark ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white';
  const dropdownBg = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const actionBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  return (
    <div className="relative w-full">
      <div className="relative mx-auto w-full">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => { if (results.length > 0) setIsOpen(true); }}
          placeholder="Search people..."
          className={`w-full rounded-[12px] border py-2.5 pl-10 pr-3 text-sm font-medium outline-none transition ${searchInputBg}`}
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900" />
          </div>
        )}
      </div>

      {isOpen && (
        <>
          <div className={`absolute left-0 right-0 z-50 mt-2 max-h-[420px] overflow-y-auto rounded-[28px] border p-3 shadow-xl w-full sm:w-[480px] ${dropdownBg}`}>
            {results.length === 0 ? (
              <p className="p-4 text-center text-xs font-semibold text-slate-400">No users found</p>
            ) : (
              <div className="space-y-2">
                {results.map((userItem) => {
                  const connState = connectedMap[userItem.id] || 'none';
                  const followState = followingMap[userItem.id] || false;
                  
                  return (
                    <div
                      key={userItem.id}
                      onClick={() => handleSelectUser(userItem.id)}
                      className={`flex flex-col gap-2 rounded-[20px] p-3.5 text-left transition cursor-pointer border border-transparent ${
                        isDark ? 'hover:bg-gray-800' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <ProfileAvatar
                          name={userItem.full_name}
                          src={userItem.profile_picture}
                          className={`h-10 w-10 shrink-0 border ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{userItem.full_name}</p>
                          <p className={`text-xs font-semibold truncate mt-0.5 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{userItem.headline}</p>
                          
                          {userItem.skills && userItem.skills.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {userItem.skills.slice(0, 3).map((skill) => (
                                <span key={skill} className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  isDark ? 'bg-gray-800 text-gray-300 border border-gray-700' : 'bg-slate-100 text-slate-700'
                                }`}>
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className={`flex justify-end gap-2 pt-2 border-t mt-1 select-none ${isDark ? 'border-gray-700' : 'border-slate-100'}`}>
                        <button
                          type="button"
                          onClick={(e) => handleConnect(e, userItem.id)}
                          className={`px-3.5 py-1.5 rounded-[12px] text-xs font-bold border transition ${
                            connState === 'connected'
                              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                              : connState === 'pending'
                              ? 'border-slate-300 bg-slate-100 text-slate-600'
                              : (isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50')
                          }`}
                        >
                          {connState === 'connected' ? 'Connected' : connState === 'pending' ? 'Pending' : 'Connect'}
                        </button>
                        
                        <button
                          type="button"
                          onClick={(e) => handleFollow(e, userItem.id)}
                          className={`px-3.5 py-1.5 rounded-[12px] text-xs font-bold transition ${
                            followState
                              ? (isDark ? 'border border-gray-700 bg-gray-800 text-gray-300' : 'border border-slate-200 bg-slate-100 text-slate-600')
                              : actionBtnClass
                          }`}
                        >
                          {followState ? 'Following' : 'Follow'}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleMessage(e, userItem.id)}
                          className={`px-3.5 py-1.5 rounded-[12px] text-xs font-bold border transition ${
                            isDark ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          Message
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
        </>
      )}
    </div>
  );
}

function Navbar() {
  
  const navigate = useNavigate();
  const location = useLocation();
  const { isDark } = useApp();
  
  const { 
    unreadMessagesCount, 
    unreadNotificationsCount, 
    fetchUnreadCounts 
  } = useAuth();

  const [notifs, setNotifs] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  useEffect(() => {
    if (isNotifOpen) {
      setLoadingNotifs(true);
      api.get('/notifications')
        .then(res => {
          setNotifs(res.data.slice(0, 5));
        })
        .catch(err => console.error("Navbar: Failed to load dropdown notifications:", err))
        .finally(() => setLoadingNotifs(false));
    }
  }, [isNotifOpen]);

  const handleNotifClick = async (notif) => {
    setIsNotifOpen(false);
    try {
      if (!notif.is_read) {
        await api.put(`/notifications/${notif.id}/read`);
        fetchUnreadCounts();
      }
      
      if (notif.type === 'message') {
        navigate(`/messaging?userId=${notif.sender_id || ''}`);
      } else if (notif.type === 'connection_request') {
        navigate('/network?tab=pending');
      } else if (notif.type === 'connection_accept') {
        navigate('/network?tab=connections');
      } else if (notif.type === 'follower') {
        navigate(`/profile/${notif.sender_id || 'me'}`);
      } else if (notif.type === 'profile_view') {
        navigate(`/profile/me`);
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error("Navbar: Failed to process notification click:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read');
      setNotifs(prev => prev.map(n => ({ ...n, is_read: true })));
      fetchUnreadCounts();
    } catch (err) {
      console.error("Navbar: Failed to mark all read:", err);
    }
  };

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const isActive = (paths) => paths.includes(location.pathname);

  const navbarBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const dropdownNotifBg = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const dividerClass = isDark ? 'divide-gray-700 border-gray-700' : 'divide-slate-200 border-slate-200';

  return (
    <>
      <nav className={`sticky top-0 z-50 w-full border-b shadow-sm transition-colors duration-200 ${navbarBgClass}`}>
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label="Go to home feed"
            className="flex flex-shrink-0 items-center gap-2.5 transition hover:opacity-80"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#0B1736] text-sm font-bold text-white shadow-sm">
              I
            </div>
            <span className={`hidden text-base font-extrabold tracking-tight sm:inline ${isDark ? 'text-white' : 'text-slate-900'}`}>IdeactraConnect</span>
          </button>

          <div className="mx-4 hidden min-w-0 flex-1 md:block md:max-w-xl lg:max-w-2xl">
            <SearchBar />
          </div>

          <div className="flex flex-shrink-0 items-center gap-1 sm:gap-2">
            <div className="flex items-center gap-0.5">
              <NavItem
                icon={Home}
                label="Home"
                onClick={() => navigate('/')}
                active={isActive(['/', '/home'])}
                isDark={isDark}
              />
              <NavItem
                icon={Users}
                label="Network"
                onClick={() => navigate('/network')}
                active={isActive(['/network'])}
                isDark={isDark}
              />
              <NavItem
                icon={FolderKanban}
                label="Projects"
                onClick={() => navigate('/projects')}
                active={isActive(['/projects'])}
                isDark={isDark}
              />
              <NavItem
                icon={Briefcase}
                label="Jobs"
                onClick={() => navigate('/jobs')}
                active={isActive(['/jobs'])}
              />
              <NavItem
                icon={Sparkles}
                label="Hire With AI"
                onClick={() => navigate("/hire-with-ai")}
                active={isActive(["/hire-with-ai"])}
                isDark={isDark}
              />
              <NavItem
                icon={Megaphone}
                label="Advertise"
                onClick={() => navigate('/advertisements')}
                active={isActive(['/advertisements'])}
                isDark={isDark}
              />
              <NavItem
                icon={MessageCircle}
                label="Messages"
                onClick={() => navigate('/messaging')}
                active={isActive(['/messaging'])}
                badge={unreadMessagesCount}
              />
              
              <div className="relative">
                <NavItem
                  icon={Bell}
                  label="Notifications"
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  active={isActive(['/notifications'])}
                  badge={unreadNotificationsCount}
                  isDark={isDark}
                />
                
                {isNotifOpen && (
                  <>
                    <div className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-[28px] border p-2 shadow-xl z-50 animate-dropdown ${dropdownNotifBg}`}>
                      <div className={`flex items-center justify-between px-4 py-3.5 border-b ${dividerClass}`}>
                        <h4 className={`font-extrabold text-xs ${isDark ? 'text-white' : 'text-slate-900'}`}>Notifications</h4>
                        {unreadNotificationsCount > 0 && (
                          <button
                            type="button"
                            onClick={handleMarkAllRead}
                            className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>
                      
                      <div className="max-h-[320px] overflow-y-auto py-1.5 custom-scrollbar space-y-1">
                        {loadingNotifs ? (
                          <div className={`p-8 text-center text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-slate-400'}`}>Loading…</div>
                        ) : notifs.length === 0 ? (
                          <div className={`p-8 text-center text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-slate-400'}`}>No notifications yet</div>
                        ) : (
                          notifs.map(notif => (
                            <div
                              key={notif.id}
                              onClick={() => handleNotifClick(notif)}
                              className={`flex items-start gap-3 p-3.5 rounded-[16px] transition cursor-pointer text-left ${
                                isDark ? 'hover:bg-gray-800' : 'hover:bg-slate-50'
                              } ${
                                !notif.is_read ? (isDark ? 'bg-gray-800/80 border-l-4 border-blue-600' : 'bg-slate-50 border-l-4 border-[#0B1736]') : ''
                              }`}
                            >
                              {notif.sender?.profile_picture ? (
                                <img
                                  src={resolveMediaUrl(notif.sender.profile_picture)}
                                  alt=""
                                  className={`h-9 w-9 rounded-full object-cover border shrink-0 ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
                                />
                              ) : (
                                <div className="h-9 w-9 rounded-full bg-[#0B1736] flex items-center justify-center shrink-0 shadow-sm">
                                  <span className="text-white text-[10px] font-bold">
                                    {notif.sender?.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2) || 'SYS'}
                                  </span>
                                </div>
                              )}
                              
                              <div className="min-w-0 flex-1">
                                <p className={`text-xs font-bold leading-relaxed ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                                  {notif.content}
                                </p>
                                <span className="text-[10px] text-slate-400 font-bold block mt-1">
                                  {formatTime(notif.created_at)}
                                </span>
                              </div>
                              {!notif.is_read && (
                                <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0 mt-2" />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                      
                      <div className={`border-t p-3 text-center ${dividerClass}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setIsNotifOpen(false);
                            navigate('/notifications');
                          }}
                          className={`text-xs font-bold transition cursor-pointer ${isDark ? 'text-white hover:text-blue-400' : 'text-[#0B1736] hover:text-blue-600'}`}
                        >
                          See all notifications
                        </button>
                      </div>
                    </div>
                    <div className="fixed inset-0 z-40" onClick={() => setIsNotifOpen(false)} />
                  </>
                )}
              </div>

            </div>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="ml-1 hidden items-center gap-2 rounded-[14px] bg-[#0B1736] px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 hover:shadow-md lg:inline-flex"
            >
              <PenLine className="h-4 w-4" aria-hidden="true" />
              <span>Create Post</span>
            </button>

            <div className={`ml-2 border-l pl-2 sm:pl-4 ${isDark ? 'border-gray-700' : 'border-slate-200'}`}>
              <ProfileDropdown />
            </div>
          </div>
        </div>

        <div className="relative pb-3 md:hidden">
          <SearchBar />
        </div>
      </div>
      </nav>
      <CareerChatbot />
    </>
  );
}

export default Navbar;