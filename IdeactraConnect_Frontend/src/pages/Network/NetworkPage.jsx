import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import api, { resolveMediaUrl } from '../../services/api';
import { Users, Zap, Check, UserCheck, MessageSquare, Trash2, UserPlus, X, Bell, ShieldAlert } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function NetworkPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('connections'); // 'connections', 'followers', 'following', 'pending'

  // Consume global app context safely
  const { isDark } = useApp();

  // Network State
  const [followers, setFollowers] = useState([]);
  const [following, setFollowing] = useState([]);
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNetwork = async () => {
    try {
      setIsLoading(true);
      
      // Load followers, following, connections, and pending requests from backend APIs
      const [followersRes, followingRes, connectionsRes, pendingRes] = await Promise.all([
        api.get('/followers'),
        api.get('/following'),
        api.get('/connections/my-connections'),
        api.get('/connections/pending')
      ]);

      const mappedFollowing = (followingRes.data || []).map(f => ({
        id: f.id,
        name: f.full_name,
        username: f.username,
        headline: f.headline || 'IdeactraConnect Member',
        avatar: f.profile_picture || f.profile_image || '',
        mutual: 0,
        isFollowing: true
      }));

      const followingIds = new Set(mappedFollowing.map(f => f.id));

      const mappedFollowers = (followersRes.data || []).map(f => ({
        id: f.id,
        name: f.full_name,
        username: f.username,
        headline: f.headline || 'IdeactraConnect Member',
        avatar: f.profile_picture || f.profile_image || '',
        mutual: 0,
        isFollowing: followingIds.has(f.id)
      }));

      const mappedConnections = (connectionsRes.data || []).map(c => ({
        id: c.id,
        name: c.full_name,
        username: c.username,
        headline: c.headline || 'IdeactraConnect Member',
        avatar: c.profile_picture || c.profile_image || '',
        mutual: 0
      }));

      const mappedPending = (pendingRes.data || []).map(p => ({
        id: p.id,
        senderId: p.sender.id,
        name: p.sender.full_name,
        username: p.sender.username,
        headline: p.sender.headline || 'IdeactraConnect Member',
        avatar: p.sender.profile_picture || p.sender.profile_image || '',
        created_at: p.created_at
      }));

      setFollowers(mappedFollowers);
      setFollowing(mappedFollowing);
      setConnections(mappedConnections);
      setPendingRequests(mappedPending);
    } catch (err) {
      console.error("Failed to load network list:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNetwork();
  }, []);

  const handleFollowToggle = async (id, isCurrentlyFollowing) => {
    try {
      const url = `/follow/${id}`;
      if (isCurrentlyFollowing) {
        await api.delete(url);
        setFollowing(prev => prev.filter(f => f.id !== id));
        setFollowers(prev => prev.map(f => f.id === id ? { ...f, isFollowing: false } : f));
      } else {
        await api.post(url);
        const userObj = followers.find(f => f.id === id) || following.find(f => f.id === id);
        if (userObj) {
          setFollowing(prev => [...prev, { ...userObj, isFollowing: true }]);
        }
        setFollowers(prev => prev.map(f => f.id === id ? { ...f, isFollowing: true } : f));
      }
    } catch (err) {
      console.error("Failed to toggle follow status:", err);
    }
  };

  const handleRemoveConnection = async (id) => {
    try {
      await api.delete(`/connections/remove/${id}`);
      setConnections(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error("Failed to remove connection:", err);
    }
  };

  const handleAcceptRequest = async (requestId, req) => {
    try {
      await api.post(`/connections/accept/${requestId}`);
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
      setConnections(prev => [...prev, {
        id: req.senderId,
        name: req.name,
        username: req.username,
        headline: req.headline,
        avatar: req.avatar,
        mutual: 0
      }]);
    } catch (err) {
      console.error("Failed to accept connection request:", err);
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await api.post(`/connections/reject/${requestId}`);
      setPendingRequests(prev => prev.filter(r => r.id !== requestId));
    } catch (err) {
      console.error("Failed to reject connection request:", err);
    }
  };

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const itemBgClass = isDark ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-800' : 'bg-slate-50/50 border-slate-200 hover:shadow-soft';
  const emptyBoxBgClass = isDark ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-slate-50 border-slate-100 text-slate-400';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';

  const tabActiveBtn = isDark 
    ? 'bg-blue-600 text-white shadow-soft' 
    : 'bg-[#0B1736] text-white shadow-soft';

  const tabInactiveBtn = isDark 
    ? 'text-gray-300 hover:bg-gray-800 hover:text-white' 
    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900';

  return (
    <PageShell>
      <div className={`flex flex-col gap-6 lg:flex-row lg:items-start select-none transition-colors duration-200 ${
        isDark ? 'text-white' : 'text-slate-900'
      }`}>
        
        {/* Network Dashboard Sidebar */}
        <aside className="w-full lg:w-80 shrink-0">
          <div className={`rounded-[32px] border p-6.5 shadow-md space-y-4 transition-colors ${cardBgClass}`}>
            <h3 className={`text-lg font-bold border-b pb-3 ${isDark ? 'text-white border-gray-700' : 'text-[#0f172a] border-slate-100'}`}>
              Manage Network
            </h3>
            
            <nav className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('connections')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  activeTab === 'connections' ? tabActiveBtn : tabInactiveBtn
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Users className="h-4 w-4" />
                  <span>Connections</span>
                </div>
                <span>{connections.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('pending')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  activeTab === 'pending' ? tabActiveBtn : tabInactiveBtn
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4" />
                  <span>Pending Requests</span>
                </div>
                {pendingRequests.length > 0 && (
                  <span className="bg-cyan text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                    {pendingRequests.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('followers')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  activeTab === 'followers' ? tabActiveBtn : tabInactiveBtn
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Zap className="h-4 w-4" />
                  <span>Followers</span>
                </div>
                <span>{followers.length}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('following')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold transition ${
                  activeTab === 'following' ? tabActiveBtn : tabInactiveBtn
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <UserCheck className="h-4 w-4" />
                  <span>Following</span>
                </div>
                <span>{following.length}</span>
              </button>
            </nav>
          </div>
        </aside>

        {/* Network Dashboard Content Panel */}
        <main className="flex-1">
          <div className={`rounded-[32px] border p-6 sm:p-8 shadow-md min-h-[500px] flex flex-col justify-start transition-colors ${cardBgClass}`}>
            <h2 className={`text-xl font-bold capitalize border-b pb-4 mb-6 ${isDark ? 'text-white border-gray-700' : 'text-[#0f172a] border-slate-100'}`}>
              {activeTab === 'connections' && 'Your Connections'}
              {activeTab === 'pending' && 'Pending Invitation Requests'}
              {activeTab === 'followers' && 'People Following You'}
              {activeTab === 'following' && 'People You Follow'}
            </h2>

            {isLoading ? (
              <div className="flex-1 flex items-center justify-center py-20">
                <div className={`h-8 w-8 animate-spin rounded-full border-4 ${
                  isDark ? 'border-gray-700 border-t-blue-500' : 'border-slate-300 border-t-[#0B1736]'
                }`} />
              </div>
            ) : (
              <div className="flex-1">
                {/* 1. CONNECTIONS */}
                {activeTab === 'connections' && (
                  connections.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border ${emptyBoxBgClass}`}>
                        <Users className="h-8 w-8" />
                      </div>
                      <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>No connections yet</p>
                      <p className={`text-xs max-w-[240px] mt-1 leading-relaxed ${subTextClass}`}>Grow your network by searching and connecting with peers.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {connections.map(user => (
                        <div key={user.id} className={`p-4 border rounded-2xl transition flex items-center justify-between gap-4 ${itemBgClass}`}>
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate(`/profile/${user.id}`)}>
                            {user.avatar ? (
                              <img src={resolveMediaUrl(user.avatar)} alt={user.name} className="h-12 w-12 rounded-full border border-slate-200 object-cover shrink-0" />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className={`font-bold text-sm truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{user.name}</h4>
                              <p className={`text-[11px] font-semibold truncate mt-0.5 ${subTextClass}`}>{user.headline}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => navigate(`/messaging?userId=${user.id}`)}
                              className={`p-2 rounded-[10px] text-white transition ${
                                isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0B1736] hover:bg-slate-800'
                              }`}
                              title="Send Message"
                            >
                              <MessageSquare className="h-4.5 w-4.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveConnection(user.id)}
                              className={`p-2 border rounded-[10px] transition ${
                                isDark 
                                  ? 'border-gray-700 text-gray-400 hover:bg-rose-950/40 hover:text-rose-400' 
                                  : 'border-slate-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600'
                              }`}
                              title="Remove Connection"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 2. PENDING REQUESTS */}
                {activeTab === 'pending' && (
                  pendingRequests.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border ${emptyBoxBgClass}`}>
                        <Bell className="h-8 w-8" />
                      </div>
                      <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>No pending requests</p>
                      <p className={`text-xs max-w-[240px] mt-1 leading-relaxed ${subTextClass}`}>Any incoming connection requests will appear here.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {pendingRequests.map(req => (
                        <div key={req.id} className={`p-4 border rounded-2xl flex items-center justify-between gap-4 ${itemBgClass}`}>
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate(`/profile/${req.senderId}`)}>
                            {req.avatar ? (
                              <img src={resolveMediaUrl(req.avatar)} alt={req.name} className="h-12 w-12 rounded-full border border-slate-200 object-cover shrink-0" />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {req.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className={`font-bold text-sm truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{req.name}</h4>
                              <p className={`text-[11px] font-semibold truncate mt-0.5 ${subTextClass}`}>{req.headline}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleAcceptRequest(req.id, req)}
                              className="px-3.5 py-1.5 bg-cyan hover:bg-cyan/85 text-white rounded-[10px] text-xs font-bold transition shadow-sm cursor-pointer"
                            >
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectRequest(req.id)}
                              className={`px-3.5 py-1.5 border rounded-[10px] text-xs font-bold transition cursor-pointer ${
                                isDark 
                                  ? 'border-gray-700 text-gray-400 hover:bg-rose-950/40 hover:text-rose-400' 
                                  : 'border-slate-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600'
                              }`}
                            >
                              Ignore
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 3. FOLLOWERS */}
                {activeTab === 'followers' && (
                  followers.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border ${emptyBoxBgClass}`}>
                        <Zap className="h-8 w-8" />
                      </div>
                      <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>No followers yet</p>
                      <p className={`text-xs max-w-[240px] mt-1 leading-relaxed ${subTextClass}`}>Share milestones or project updates to build your followers.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {followers.map(user => (
                        <div key={user.id} className={`p-4 border rounded-2xl transition flex items-center justify-between gap-4 ${itemBgClass}`}>
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate(`/profile/${user.id}`)}>
                            {user.avatar ? (
                              <img src={resolveMediaUrl(user.avatar)} alt={user.name} className="h-12 w-12 rounded-full border border-slate-200 object-cover shrink-0" />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className={`font-bold text-sm truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{user.name}</h4>
                              <p className={`text-[11px] font-semibold truncate mt-0.5 ${subTextClass}`}>{user.headline}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleFollowToggle(user.id, user.isFollowing)}
                              className={`px-3 py-1.5 text-xs font-bold rounded-[10px] transition border flex items-center gap-1 ${
                                user.isFollowing
                                  ? (isDark ? 'border-gray-700 bg-gray-800 text-gray-300' : 'border-slate-300 bg-slate-100 text-slate-600')
                                  : (isDark ? 'border-blue-500 bg-transparent text-blue-400 hover:bg-blue-500/10' : 'border-[#0B1736] bg-white text-[#0B1736] hover:bg-slate-50')
                              }`}
                            >
                              {user.isFollowing && <Check className="h-3 w-3" />}
                              <span>{user.isFollowing ? 'Following' : 'Follow Back'}</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}

                {/* 4. FOLLOWING */}
                {activeTab === 'following' && (
                  following.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center">
                      <div className={`h-16 w-16 rounded-full flex items-center justify-center mb-4 border ${emptyBoxBgClass}`}>
                        <UserCheck className="h-8 w-8" />
                      </div>
                      <p className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-700'}`}>No following yet</p>
                      <p className={`text-xs max-w-[240px] mt-1 leading-relaxed ${subTextClass}`}>Discover and follow creators to build your home feed.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {following.map(user => (
                        <div key={user.id} className={`p-4 border rounded-2xl transition flex items-center justify-between gap-4 ${itemBgClass}`}>
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => navigate(`/profile/${user.id}`)}>
                            {user.avatar ? (
                              <img src={resolveMediaUrl(user.avatar)} alt={user.name} className="h-12 w-12 rounded-full border border-slate-200 object-cover shrink-0" />
                            ) : (
                              <div className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center text-white text-sm font-bold shrink-0">
                                {user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <h4 className={`font-bold text-sm truncate ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{user.name}</h4>
                              <p className={`text-[11px] font-semibold truncate mt-0.5 ${subTextClass}`}>{user.headline}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => navigate(`/messaging?userId=${user.id}`)}
                              className={`p-2 rounded-[10px] text-white transition shadow-sm ${
                                isDark ? 'bg-blue-600 hover:bg-blue-500' : 'bg-[#0B1736] hover:bg-slate-800'
                              }`}
                              title="Send Message"
                            >
                              <MessageSquare className="h-4.5 w-4.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFollowToggle(user.id, true)}
                              className={`px-3 py-1.5 border rounded-[10px] text-xs font-bold transition flex items-center gap-1 ${
                                isDark 
                                  ? 'border-gray-700 text-gray-400 hover:bg-rose-950/40 hover:text-rose-400' 
                                  : 'border-slate-300 hover:bg-rose-50 text-slate-500 hover:text-rose-600'
                              }`}
                              title="Unfollow"
                            >
                              Unfollow
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            )}

          </div>
        </main>
      </div>
    </PageShell>
  );
}