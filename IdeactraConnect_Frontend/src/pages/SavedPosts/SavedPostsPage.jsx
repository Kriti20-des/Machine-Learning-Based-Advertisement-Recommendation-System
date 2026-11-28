import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import FeedPost from '../../components/home/FeedPost';
import api from '../../services/api';
import { Bookmark, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SavedPostsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { isDark } = useApp();

  useEffect(() => {
    const fetchSavedPosts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/posts/saved');
        setPosts(response.data || []);
      } catch (err) {
        console.error('SavedPostsPage: Failed to fetch saved posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedPosts();
  }, []);

  const handlePostUnsaved = (postId) => {
    setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
  };

  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const itemBgClass = isDark ? 'bg-gray-800/60 border-gray-700 hover:bg-gray-800' : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50 hover:border-slate-200';
  const iconBgClass = isDark ? 'bg-gray-800 text-white' : 'bg-slate-100 text-slate-800';
  const textSubClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const skeletonBgClass = isDark ? 'bg-gray-800' : 'bg-slate-100';

  return (
    <PageShell>
      <div className="mx-auto max-w-4xl space-y-6">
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
              <Bookmark className="h-6 w-6" />
            </div>
            <div>
              <h1 className={`text-2xl font-bold font-outfit ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>Saved Posts</h1>
              <p className={`text-sm font-medium ${textSubClass}`}>Posts you've bookmarked to revisit later</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 animate-pulse">
              <div className={`h-16 rounded-2xl ${skeletonBgClass}`} />
              <div className={`h-16 rounded-2xl ${skeletonBgClass}`} />
            </div>
          ) : posts.length === 0 ? (
            <div className="py-12 text-center">
              <p className={`text-base italic ${textSubClass}`}>You haven't saved any posts yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <FeedPost
                  key={post.id}
                  post={post}
                  onFollowToggle={() => {}}
                  onDelete={() => {}}
                  onUnsave={() => handlePostUnsaved(post.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
