import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import ProfileAvatar from '../../components/profile/ProfileAvatar';
import api from '../../services/api';
import { Users, ArrowLeft } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function FollowersPage() {
  const [followers, setFollowers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Consume global app context safely
  const { isDark } = useApp();

  useEffect(() => {
    const fetchFollowers = async () => {
      try {
        setLoading(true);
        const response = await api.get('/followers');
        console.log("FollowersPage: API Response:", response.data);
        setFollowers(response.data || []);
      } catch (err) {
        console.error("FollowersPage: Failed to fetch followers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFollowers();
  }, []);

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const itemBgClass = isDark ? 'bg-gray-800/60 border-gray-700 hover:bg-gray-800' : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50 hover:border-slate-200';
  const iconBgClass = isDark ? 'bg-gray-800 text-white' : 'bg-slate-100 text-slate-800';
  const textSubClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const skeletonBgClass = isDark ? 'bg-gray-800' : 'bg-slate-100';

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Back navigation header */}
        <button
          onClick={() => navigate(-1)}
          className={`flex items-center gap-2 text-sm font-semibold transition ${
            isDark ? 'text-gray-300 hover:text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Profile</span>
        </button>

        <div className={`rounded-[32px] border p-6 shadow-md sm:p-8 transition-colors ${cardBgClass}`}>
          <div className={`flex items-center gap-3 border-b pb-6 mb-6 ${isDark ? 'border-gray-700' : 'border-slate-100'}`}>
            <div className={`flex h-12 w-12 items-center justify-center rounded-[16px] ${iconBgClass}`}>
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold font-outfit ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>Followers</h1>
              <p className={`text-sm font-medium ${textSubClass}`}>People who are following you</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className={`h-16 rounded-2xl ${skeletonBgClass}`} />
              <div className={`h-16 rounded-2xl ${skeletonBgClass}`} />
              <div className={`h-16 rounded-2xl ${skeletonBgClass}`} />
            </div>
          ) : followers.length === 0 ? (
            <div className="py-12 text-center">
              <p className={`text-base italic ${textSubClass}`}>You don't have any followers yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {followers.map((follower) => (
                <div
                  key={follower.id}
                  className={`flex items-center justify-between gap-4 rounded-[20px] border p-4 transition ${itemBgClass}`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <ProfileAvatar
                      name={follower.full_name}
                      src={follower.profile_picture}
                      className="h-12 w-12 rounded-[14px]"
                    />
                    <div className="min-w-0">
                      <p className={`truncate text-base font-semibold ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{follower.full_name}</p>
                      <p className={`truncate text-xs font-medium ${textSubClass}`}>
                        {follower.username ? `@${follower.username}` : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => navigate(`/profile/${follower.id}`)}
                    className="inline-flex flex-shrink-0 items-center rounded-[10px] bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                  >
                    View Profile
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}