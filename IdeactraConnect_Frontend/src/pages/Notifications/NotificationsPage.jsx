import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { 
  Bell, 
  Heart, 
  MessageSquare, 
  UserPlus, 
  Eye, 
  Check, 
  CheckSquare, 
  Sparkles,
  ArrowRight,
  Bookmark,
  Briefcase
} from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { fetchUnreadCounts } = useAuth();

  // Consume global app context safely
  const { isDark } = useApp();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'unread'

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data);
    } catch (err) {
      console.error("NotificationsPage: Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Listen to incoming WebSocket events
  useEffect(() => {
    const handleLiveEvent = (e) => {
      const payload = e.detail;
      if (payload.type === 'notification') {
        // Prepend the new notification
        setNotifications(prev => [payload.data, ...prev]);
        fetchUnreadCounts();
      }
    };
    window.addEventListener('ws-message', handleLiveEvent);
    return () => window.removeEventListener('ws-message', handleLiveEvent);
  }, [fetchUnreadCounts]);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      fetchUnreadCounts();
    } catch (err) {
      console.error("NotificationsPage: Failed to mark all read:", err);
    }
  };

  const handleMarkSingleRead = async (e, id) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      fetchUnreadCounts();
    } catch (err) {
      console.error("NotificationsPage: Failed to mark notification read:", err);
    }
  };

  const handleNotificationClick = async (notif) => {
    try {
      if (!notif.is_read) {
        await api.put(`/notifications/${notif.id}/read`);
        setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
        fetchUnreadCounts();
      }

      // Handle navigation based on type
      if (notif.type === 'message') {
        navigate(`/messaging?userId=${notif.sender_id || ''}`);
      } else if (notif.type === 'connection_request') {
        navigate('/network?tab=pending');
      } else if (notif.type === 'connection_accept') {
        navigate('/network?tab=connections');
      } else if (notif.type === 'follower') {
        navigate(`/profile/${notif.sender_id || 'me'}`);
      } else if (notif.type === 'profile_view') {
        navigate(`/profile/${notif.sender_id || 'me'}`);
      } else if (notif.type === 'job_application') {
        navigate('/jobs');
      } else {
        navigate('/'); // Default fallback
      }
    } catch (err) {
      console.error("NotificationsPage: Error clicking notification:", err);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'like':
        return <Heart className="h-4 w-4 text-red-500 fill-red-500" />;
      case 'comment':
        return <MessageSquare className="h-4 w-4 text-blue-500 fill-blue-500/10" />;
      case 'mention':
        return <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500/10" />;
      case 'connection_request':
        return <UserPlus className="h-4 w-4 text-cyan" />;
      case 'connection_accept':
        return <CheckSquare className="h-4 w-4 text-emerald-500" />;
      case 'follower':
        return <Bookmark className="h-4 w-4 text-indigo-500" />;
      case 'profile_view':
        return <Eye className="h-4 w-4 text-indigo-600" />;
      case 'message':
        return <MessageSquare className="h-4 w-4 text-cyan fill-cyan/10" />;
      case 'job_application':
        return <Briefcase className="h-4 w-4 text-[#0B1736]" />;
      default:
        return <Bell className={`h-4 w-4 ${isDark ? 'text-gray-400' : 'text-slate-500'}`} />;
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

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'unread') return !n.is_read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-100';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';

  const activeTabClass = isDark 
    ? 'bg-gray-800 text-white font-bold' 
    : 'bg-slate-100 text-slate-950 font-semibold';

  const inactiveTabClass = isDark 
    ? 'text-gray-400 hover:bg-gray-800/60 hover:text-white' 
    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900';

  const countBadgeClass = isDark
    ? 'bg-gray-800 text-gray-300'
    : 'bg-slate-200 text-slate-700';

  const itemHoverClass = isDark
    ? 'hover:bg-gray-800/80'
    : 'hover:bg-slate-50';

  const unreadItemBg = isDark
    ? 'bg-gray-800/50 border-l-2 border-cyan pl-2.5'
    : 'bg-slate-50/50 border-l-2 border-cyan pl-2.5';

  const iconBadgeBg = isDark
    ? 'bg-[#1b1f23] border-gray-700'
    : 'bg-white border-slate-100';

  const skeletonBgClass = isDark
    ? 'bg-gray-800'
    : 'bg-slate-200';

  return (
    <PageShell>
      <div className={`mx-auto max-w-[1100px] py-4 transition-colors duration-200 ${
        isDark ? 'text-white' : 'text-slate-900'
      }`}>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          
          {/* Left panel: Filters & stats */}
          <div className="lg:col-span-1">
            <div className={`rounded-[24px] border p-5 shadow-sm transition-colors ${cardBgClass}`}>
              <h2 className={`text-lg font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                <Bell className={`h-5 w-5 ${isDark ? 'text-gray-300' : 'text-slate-600'}`} />
                Manage
              </h2>
              
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                    activeTab === 'all' ? activeTabClass : inactiveTabClass
                  }`}
                >
                  <span>All Notifications</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${countBadgeClass}`}>
                    {notifications.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('unread')}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                    activeTab === 'unread' ? activeTabClass : inactiveTabClass
                  }`}
                >
                  <span>Unread</span>
                  {unreadCount > 0 && (
                    <span className="bg-cyan text-white text-xs px-2 py-0.5 rounded-full font-extrabold animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className={`mt-6 w-full flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition shadow-sm ${
                    isDark
                      ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700'
                      : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-4 w-4 text-emerald-500" />
                  Mark all as read
                </button>
              )}
            </div>
          </div>

          {/* Right panel: Main notifications feed */}
          <div className="lg:col-span-3">
            <div className={`rounded-[24px] border p-6 shadow-sm min-h-[500px] flex flex-col transition-colors ${cardBgClass}`}>
              
              <div className={`flex items-center justify-between pb-4 border-b mb-4 ${borderDividerClass}`}>
                <div>
                  <h1 className={`text-xl font-extrabold ${isDark ? 'text-white' : 'text-slate-950'}`}>Notifications</h1>
                  <p className={`text-xs font-medium mt-0.5 ${subTextClass}`}>
                    {activeTab === 'unread' ? `Showing ${filteredNotifications.length} unread updates` : 'Stay updated on your profile & network activity'}
                  </p>
                </div>
                
                {activeTab === 'unread' && unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="text-xs font-bold text-cyan hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Skeletons while loading */}
              {loading ? (
                <div className="space-y-4 flex-1">
                  {[1, 2, 3, 4].map(idx => (
                    <div key={idx} className={`flex gap-4 p-4 border rounded-2xl animate-pulse ${isDark ? 'border-gray-700/60' : 'border-slate-100'}`}>
                      <div className={`h-10 w-10 rounded-full shrink-0 ${skeletonBgClass}`} />
                      <div className="flex-1 space-y-2 py-1">
                        <div className={`h-3.5 rounded-full w-3/4 ${skeletonBgClass}`} />
                        <div className={`h-3 rounded-full w-1/4 ${skeletonBgClass}`} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredNotifications.length === 0 ? (
                /* Empty state */
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border shadow-inner ${
                    isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-slate-50 border-slate-100 text-slate-400'
                  }`}>
                    <Bell className="h-8 w-8" />
                  </div>
                  <h3 className={`text-base font-bold ${isDark ? 'text-white' : 'text-slate-950'}`}>All caught up!</h3>
                  <p className={`text-sm max-w-sm mt-1 ${subTextClass}`}>
                    No new notifications to display right now. We will alert you when you receive new interactions.
                  </p>
                </div>
              ) : (
                /* Notification list */
                <div className={`divide-y ${isDark ? 'divide-gray-800' : 'divide-slate-100'}`}>
                  {filteredNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => handleNotificationClick(notif)}
                      className={`group relative flex items-start gap-4 py-4 px-3 rounded-2xl transition duration-150 cursor-pointer text-left ${itemHoverClass} ${
                        !notif.is_read ? unreadItemBg : ''
                      }`}
                    >
                      {/* Avatar & Icon badge */}
                      <div className="relative shrink-0">
                        <ProfileAvatar
                          name={notif.sender?.full_name || 'System'}
                          src={notif.sender?.profile_picture}
                          className="h-10 w-10 border border-slate-100"
                        />
                        <div className={`absolute -bottom-1 -right-1 rounded-full p-1 shadow border flex items-center justify-center ${iconBadgeBg}`}>
                          {getNotificationIcon(notif.type)}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1 py-0.5">
                        <p className={`text-sm leading-relaxed font-medium ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
                          {notif.content}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className={`text-[11px] font-bold ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                            {formatTime(notif.created_at)}
                          </span>
                          
                          {!notif.is_read && (
                            <>
                              <span className={`h-1 w-1 rounded-full ${isDark ? 'bg-gray-600' : 'bg-slate-300'}`} />
                              <span className="text-[10.5px] text-cyan font-extrabold uppercase tracking-wide">
                                New
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Action buttons (only visible on hover, or always for unread on mobile) */}
                      <div className="shrink-0 flex items-center gap-2 self-center">
                        {!notif.is_read && (
                          <button
                            type="button"
                            onClick={(e) => handleMarkSingleRead(e, notif.id)}
                            title="Mark as read"
                            className={`p-2 rounded-full border transition shadow-sm opacity-0 group-hover:opacity-100 focus:opacity-100 ${
                              isDark
                                ? 'border-gray-700 bg-gray-800 text-gray-300 hover:text-emerald-400 hover:bg-gray-700'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-emerald-600'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <ArrowRight className={`h-4 w-4 transition-transform group-hover:translate-x-1 ${
                          isDark ? 'text-gray-600 group-hover:text-gray-300' : 'text-slate-300 group-hover:text-slate-600'
                        }`} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </PageShell>
  );
}