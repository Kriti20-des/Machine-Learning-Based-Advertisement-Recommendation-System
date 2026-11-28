import React, { useState, useEffect } from 'react';
import { ThumbsUp, MessageSquare, CornerUpRight, Heart } from 'lucide-react';
import api from '../../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ActivityFeed({ userName, profileId }) {
  const { isDark, profileData } = useApp();
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Verification badge check
  const verificationStatus = profileData?.verificationStatus || profileData?.verification_status || '';
  const isVerified = verificationStatus.includes("Verified");
  const isPremiumVerified = verificationStatus.includes("Premium");

  useEffect(() => {
    const fetchActivities = async () => {
      if (!profileId) return;
      try {
        setIsLoading(true);
        const response = await api.get('/posts');
        const feedPosts = response.data || [];
        
        // Filter posts created by the active user profile
        const userPosts = feedPosts.filter(
          post => String(post.author?.id) === String(profileId)
        );
        
        setActivities(
          userPosts.map(post => ({
            id: post.id,
            title: post.content,
            time: new Date(post.created_at).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
            likes: post.likes_count || 0,
            comments: post.comments_count || 0,
            shares: 0,
            hasLiked: post.is_liked || false
          }))
        );
      } catch (err) {
        console.error("Failed to load user activity:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchActivities();
  }, [profileId]);

  const handleLike = async (id) => {
    const activityObj = activities.find(act => act.id === id);
    if (!activityObj) return;

    const currentlyLiked = activityObj.hasLiked;
    try {
      if (currentlyLiked) {
        await api.delete(`/posts/${id}/like`);
        setActivities(prev =>
          prev.map(act =>
            act.id === id
              ? { ...act, hasLiked: false, likes: Math.max(0, act.likes - 1) }
              : act
          )
        );
      } else {
        await api.post(`/posts/${id}/like`);
        setActivities(prev =>
          prev.map(act =>
            act.id === id
              ? { ...act, hasLiked: true, likes: act.likes + 1 }
              : act
          )
        );
      }
    } catch (err) {
      console.error("Failed to toggle post like:", err);
    }
  };

  // Dynamic Theme Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headingClass = isDark ? 'text-white' : 'text-[#0f172a]';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const postItemClass = isDark 
    ? 'bg-gray-800/60 border-gray-700/60 hover:bg-gray-800' 
    : 'bg-slate-50/70 border-slate-200/50 hover:bg-slate-50';
  const postTextClass = isDark ? 'text-gray-200' : 'text-slate-800';

  if (isLoading) {
    return (
      <section className={`rounded-[32px] border p-6 shadow-md sm:p-8 transition-colors duration-200 ${cardBgClass}`}>
        <h3 className={`text-2xl font-semibold mb-6 ${headingClass}`}>Activity</h3>
        <div className="flex items-center justify-center py-12">
          <div className="h-6 w-6 animate-spin rounded-full border-4 border-slate-300 border-t-[#0B1736]" />
        </div>
      </section>
    );
  }

  return (
    <section className={`rounded-[32px] border p-6 shadow-md sm:p-8 transition-colors duration-200 ${cardBgClass}`}>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-2">
        <div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <h3 className={`text-2xl font-semibold ${headingClass}`}>Activity</h3>
            {isVerified && (
              <svg 
                className={`w-4 h-4 ml-1 inline-block ${isPremiumVerified ? "text-blue-500 fill-current" : "text-slate-500 fill-current"}`} 
                viewBox="0 0 24 24"
                title={verificationStatus}
              >
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
            )}
          </div>
          <p className={`text-xs font-semibold mt-1 ${subTextClass}`}>
            Recent posts and shares by {userName || 'this user'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {activities.length === 0 ? (
          <div className={`rounded-[20px] border border-dashed py-12 text-center ${
            isDark ? 'border-gray-700 bg-gray-800/30' : 'border-slate-200 bg-slate-50/50'
          }`}>
            <p className={`text-sm font-semibold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>No recent posts</p>
            <p className={`mt-1 text-xs max-w-[280px] mx-auto ${subTextClass}`}>
              When {userName || 'this user'} shares update posts, they will appear here.
            </p>
          </div>
        ) : (
          activities.map((act) => (
            <div
              key={act.id}
              className={`p-5 border rounded-2xl transition flex flex-col justify-between ${postItemClass}`}
            >
              <div>
                <div className={`flex items-center gap-2 mb-2 text-[10px] font-semibold ${subTextClass}`}>
                  <span>Post</span>
                  <span>•</span>
                  <span>{act.time}</span>
                </div>

                <p className={`text-sm leading-relaxed break-words font-medium ${postTextClass}`}>
                  {act.title}
                </p>
              </div>

              {/* Stats row */}
              <div className={`flex items-center gap-3.5 mt-4 pt-3 border-t text-[11px] font-bold select-none ${
                isDark ? 'border-gray-700/80 text-gray-400' : 'border-slate-100/80 text-slate-600'
              }`}>
                <span className="flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500 shrink-0" />
                  <span>{act.likes} likes</span>
                </span>
                <span>•</span>
                <span>{act.comments} comments</span>
              </div>

              {/* Action buttons footer */}
              <div className="flex items-center gap-2 mt-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleLike(act.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                    act.hasLiked
                      ? (isDark ? 'bg-gray-700 text-white' : 'bg-slate-100 text-[#0B1736]')
                      : (isDark ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800')
                  }`}
                >
                  <ThumbsUp className={`h-4 w-4 ${act.hasLiked ? (isDark ? 'fill-white text-white' : 'fill-[#0B1736] text-[#0B1736]') : ''}`} />
                  <span>Like</span>
                </button>

                <button
                  type="button"
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                    isDark ? 'text-gray-400 hover:bg-gray-700 hover:text-white' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Comment</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}