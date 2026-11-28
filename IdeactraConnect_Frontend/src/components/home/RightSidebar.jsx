import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Users, Zap, Calendar, Rocket, Award, X } from 'lucide-react';
import api, { resolveMediaUrl } from '../../services/api';
import SidebarWidget from '../SidebarWidget';
import SponsoredAds from "./SponsoredAds";
import { useApp } from '../../context/AppContext';

const trendingTopics = [
  { topic: 'Product Design', posts: 2847, icon: Zap, trend: '+12%' },
  { topic: 'Web Development', posts: 3214, icon: Rocket, trend: '+18%' },
  { topic: 'Data Science', posts: 2105, icon: TrendingUp, trend: '+9%' },
  { topic: 'UI/UX Design', posts: 1893, icon: Award, trend: '+15%' },
];

const opportunities = [
  { title: 'Frontend Dev Internship', company: 'TechCorp', type: 'Internship', icon: Calendar },
  { title: 'Design Hackathon 2026', company: 'InnovateLabs', type: 'Hackathon', icon: Rocket },
  { title: 'Senior Designer Role', company: 'StartupXYZ', type: 'Job', icon: Zap },
];

const renderAvatar = (person, isDark) => {
  const avatarUrl = resolveMediaUrl(person.avatar);
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={person.name}
        className={`h-10 w-10 rounded-full object-cover flex-shrink-0 border ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
      />
    );
  }
  
  const initials = person.name
    ? person.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';
    
  return (
    <div className="h-10 w-10 rounded-full bg-[#0B1736] flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm">
      {initials}
    </div>
  );
};

export default function RightSidebar({ ads = [] }) {
  const navigate = useNavigate();
  const { isDark } = useApp();
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State for SidebarWidget interaction
  const [modalData, setModalData] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenModal = (content) => {
    setModalData(content);
    setIsModalOpen(true);
  };

  // Fetch current follows and recommendations on mount
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const response = await api.get('/connections/recommendations?limit=4');
        const recommendedList = response.data || [];
        
        const followsResponse = await api.get('/following');
        const followingList = followsResponse.data || [];
        const followingIds = new Set(followingList.map(u => u.id));
        
        setPeople(
          recommendedList.map(p => ({
            id: p.id,
            name: p.full_name,
            username: p.username,
            avatar: p.profile_picture,
            headline: p.headline,
            mutual: p.mutual_connections_count,
            reason: p.reason,
            isFollowed: followingIds.has(p.id)
          }))
        );
      } catch (err) {
        console.error("RightSidebar: Failed to fetch recommendations:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  // Listen to custom window events to keep follow state in sync across components
  useEffect(() => {
    const handleFollowToggleEvent = (e) => {
      const { authorId, isFollowed } = e.detail;
      setPeople(prev =>
        prev.map(p =>
          p.id === authorId
            ? { ...p, isFollowed }
            : p
        )
      );
    };
    window.addEventListener('follow-toggle', handleFollowToggleEvent);
    return () => window.removeEventListener('follow-toggle', handleFollowToggleEvent);
  }, []);

  const handleFollowClick = async (personId, isCurrentlyFollowing) => {
    const action = isCurrentlyFollowing ? 'unfollow' : 'follow';
    const requestUrl = `/follow/${personId}`;
    
    try {
      if (isCurrentlyFollowing) {
        await api.delete(requestUrl);
      } else {
        await api.post(requestUrl);
      }
      
      const newFollowState = !isCurrentlyFollowing;
      
      // Update local state
      setPeople(prev =>
        prev.map(p =>
          p.id === personId
            ? { ...p, isFollowed: newFollowState }
            : p
        )
      );
      
      // Dispatch custom event to sync with Feed
      window.dispatchEvent(new CustomEvent('follow-toggle', {
        detail: { authorId: personId, isFollowed: newFollowState }
      }));
    } catch (err) {
      console.error(`RightSidebar: Failed to ${action} user ${personId}:`, err);
    }
  };

  // Exact synchronized tokens matching JobsPage, QuickAccessSection and UserProfileCard standards
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-slate-900';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const dividerClass = isDark ? 'divide-gray-700' : 'divide-slate-200';
  const itemHoverClass = isDark ? 'bg-gray-800/60 hover:bg-gray-800 border border-gray-700 text-gray-200' : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border border-transparent';
  const actionBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  return (
    <div className="space-y-6">
      {/* Trending Topics */}
      <div className={`rounded-[28px] border shadow-sm p-6 ${cardBgClass}`}>
        <h3 className={`text-lg font-extrabold mb-4 flex items-center gap-2 ${headingClass}`}>
          <TrendingUp className="h-5 w-5" />
          Trending Topics
        </h3>
        <div className="space-y-3">
          {trendingTopics.map((item, idx) => {
            const Icon = item.icon;
            return (
              <button
                key={idx}
                type="button"
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[16px] transition text-left ${itemHoverClass}`}
              >
                <Icon className={`h-5 w-5 flex-shrink-0 ${isDark ? 'text-gray-300' : 'text-slate-700'}`} />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{item.topic}</p>
                  <p className={`text-xs mt-0.5 ${subTextClass}`}>{item.posts.toLocaleString()} posts</p>
                </div>
                <span className="text-xs font-bold text-emerald-500 whitespace-nowrap">{item.trend}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recommended People */}
      <div className={`rounded-[28px] border shadow-sm p-6 ${cardBgClass}`}>
        <h3 className={`text-lg font-extrabold mb-4 flex items-center gap-2 ${headingClass}`}>
          <Users className="h-5 w-5" />
          Recommended People
        </h3>
        <div className="space-y-3">
          {loading ? (
            <div className={`text-center py-4 text-xs font-semibold ${subTextClass}`}>
              Loading recommendations...
            </div>
          ) : people.length === 0 ? (
            <div className={`text-center py-4 text-xs font-semibold ${subTextClass}`}>
              No new recommendations
            </div>
          ) : (
            people.map((person) => (
              <div 
                key={person.id} 
                onClick={() => navigate(`/profile/${person.id}`)}
                className={`flex items-center gap-3 p-3.5 rounded-[16px] transition duration-200 cursor-pointer ${itemHoverClass}`}
              >
                {renderAvatar(person, isDark)}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm truncate">{person.name}</p>
                  <p className={`text-[11px] font-medium truncate mt-0.5 ${subTextClass}`} title={person.reason}>
                    {person.reason}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleFollowClick(person.id, person.isFollowed);
                  }}
                  className={`px-3.5 py-1.5 rounded-[12px] font-bold text-xs transition duration-200 whitespace-nowrap ${
                    person.isFollowed
                      ? (isDark ? 'bg-gray-700 text-gray-200 hover:bg-rose-900/50 hover:text-rose-300' : 'bg-slate-200 text-slate-700 hover:bg-red-100 hover:text-red-700')
                      : actionBtnClass
                  }`}
                >
                  {person.isFollowed ? 'Following' : 'Follow'}
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Opportunities */}
      <div className={`rounded-[28px] border shadow-sm p-6 ${cardBgClass}`}>
        <h3 className={`text-lg font-extrabold mb-4 flex items-center gap-2 ${headingClass}`}>
          <Rocket className="h-5 w-5" />
          Opportunities
        </h3>
        <div className="space-y-3">
          {opportunities.map((opp, idx) => {
            const Icon = opp.icon;
            return (
              <button
                key={idx}
                type="button"
                className={`w-full text-left p-3.5 rounded-[16px] transition ${itemHoverClass}`}
              >
                <div className="flex items-start gap-3">
                  <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${isDark ? 'text-gray-300' : 'text-slate-700'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm">{opp.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs font-semibold ${subTextClass}`}>{opp.company}</span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isDark ? 'bg-gray-700 text-gray-200' : 'bg-slate-100 text-slate-700'}`}>
                        {opp.type}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sponsored Advertisements */}
      <SponsoredAds ads={ads} />

      {/* Sidebar Widget (Interactive & Clickable) */}
      <SidebarWidget openGlobalModal={handleOpenModal} />

      {/* Interactive Modal Popup for Sidebar Widget Links */}
      {isModalOpen && modalData && (
        <div className="fixed inset-0 bg-black/60 z-[1000] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`w-full max-w-xl rounded-[32px] shadow-2xl p-6 relative flex flex-col max-h-[80vh] border ${cardBgClass}`}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className={`absolute right-5 top-5 p-1 rounded-full transition ${subTextClass} hover:${headingClass}`}
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className={`text-base font-extrabold mb-1 tracking-tight ${headingClass}`}>{modalData.title}</h3>
            {modalData.lastUpdated && (
              <p className={`text-[11px] font-medium mb-4 ${subTextClass}`}>{modalData.lastUpdated}</p>
            )}

            <div className="overflow-y-auto space-y-4 pr-1 text-xs leading-relaxed custom-scrollbar">
              {modalData.introduction && (
                <p className={`italic p-3.5 rounded-[16px] border font-medium ${isDark ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                  {modalData.introduction}
                </p>
              )}
              {modalData.sections?.map((sec, i) => (
                <div key={i} className="space-y-1">
                  <h4 className={`font-extrabold text-xs uppercase tracking-wide ${headingClass}`}>{sec.heading}</h4>
                  <p className={`font-medium ${subTextClass}`}>{sec.body}</p>
                </div>
              ))}
            </div>

            <div className={`mt-5 pt-4 border-t flex justify-end ${dividerClass}`}>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={`rounded-[12px] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition ${actionBtnClass}`}
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}