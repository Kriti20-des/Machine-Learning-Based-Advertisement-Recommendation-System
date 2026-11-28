import React, { useState, useEffect, useCallback } from 'react';
import FeedPost from './FeedPost';
import AdCard from './AdCard';
import api from '../../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const samplePosts = [
  {
    id: 1,
    author: 'Sarah Chen',
    authorId: 13,
    role: 'Senior Product Designer @ TechCorp',
    timestamp: '2 hours ago',
    content: 'Just launched our new design system! After 6 months of collaboration with our engineering team, we\'re excited to share how we\'ve streamlined our design-to-code workflow. The new system reduces handoff time by 40% and improves consistency across all our products. 🚀',
    likes: 342,
    comments: 28,
    shares: 45,
    isFollowed: true,
    image: null,
  },
  {
    id: 2,
    author: 'James Wilson',
    authorId: 14,
    role: 'Full Stack Developer @ StartupXYZ',
    timestamp: '4 hours ago',
    content: 'Started learning Rust today. The community is amazing! Already loving the memory safety features and the compiler that actually helps you write better code. Any recommendations for projects to build with Rust?',
    likes: 521,
    comments: 87,
    shares: 92,
    isFollowed: false,
    image: null,
  },
  {
    id: 3,
    author: 'Emma Rodriguez',
    authorId: 15,
    role: 'Product Manager @ InnovateLabs',
    timestamp: '6 hours ago',
    content: 'We\'re hiring! Looking for passionate engineers who want to work on problems that matter. If you\'re interested in building tools for the developer community, let\'s chat. Open roles: Senior Frontend Engineer, DevOps Engineer, and Product Designer.',
    likes: 678,
    comments: 142,
    shares: 234,
    isFollowed: true,
    image: null,
  },
  {
    id: 4,
    author: 'Michael Brown',
    authorId: 16,
    role: 'Data Analyst @ DataViz Co',
    timestamp: '1 day ago',
    content: 'Just finished an analysis on tech job market trends. Key findings: demand for AI/ML roles up 156% YoY, median salaries increased 18%, and companies are prioritizing soft skills alongside technical expertise. Full report coming next week!',
    likes: 803,
    comments: 156,
    shares: 312,
    isFollowed: false,
    image: null,
  },
];

// ✅ CHANGED: Feed({ ads = [] }) already destructures ads with a default empty array (kept as-is, confirmed correct)
export default function Feed({ ads = [] }) {
 console.log("Ads received in Feed:", ads);
 console.log("Ads count:", ads.length);

  const [posts, setPosts] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  // Consume global app context safely
  const { isDark } = useApp();

  // Fetch following list and posts from backend on mount
  useEffect(() => {
    const fetchFeed = async () => {
      setIsLoading(true);
      try {
        const postsResponse = await api.get('/posts');
        const loadedPosts = postsResponse.data || [];

        
        
        const followingResponse = await api.get('/following');
        const followingList = followingResponse.data || [];
        const followingIds = new Set(followingList.map(u => u.id));
        
        const mappedPosts = loadedPosts.map(post => ({
          ...post,
          isFollowed: post.author?.id ? followingIds.has(post.author.id) : false
        }));
        
        setPosts(mappedPosts);

        // ✅ CHANGED: Debug logs for posts and ads
        console.log('Feed: Loaded posts:', mappedPosts);
        console.log('Feed: Ads available:', ads);

        // ✅ CHANGED: setHasMore now based on whether we have enough posts to paginate,
        // instead of always being false
        setHasMore(mappedPosts.length >= 6);
      } catch (err) {
        console.error("Feed: Failed to load feed:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchFeed();
  }, []);

  // Listen to post-created events to insert new posts instantly
  useEffect(() => {
    const handlePostCreated = (e) => {
      const newPost = e.detail;
      setPosts(prev => [{ ...newPost, isFollowed: false }, ...prev]);
    };
    window.addEventListener('post-created', handlePostCreated);
    return () => window.removeEventListener('post-created', handlePostCreated);
  }, []);

  // Listen to custom window events to keep follow state in sync across components
  useEffect(() => {
    const handleFollowToggleEvent = (e) => {
      const { authorId, isFollowed } = e.detail;
      setPosts(prev =>
        prev.map(post =>
          post.author?.id === authorId
            ? { ...post, isFollowed }
            : post
        )
      );
    };
    window.addEventListener('follow-toggle', handleFollowToggleEvent);
    return () => window.removeEventListener('follow-toggle', handleFollowToggleEvent);
  }, []);

  const handleFollowToggle = async (postId, authorId, isCurrentlyFollowing) => {
    if (!authorId) return;
    const action = isCurrentlyFollowing ? 'unfollow' : 'follow';
    const requestUrl = `/follow/${authorId}`;
    
    try {
      if (isCurrentlyFollowing) {
        await api.delete(requestUrl);
      } else {
        await api.post(requestUrl);
      }
      
      const newFollowState = !isCurrentlyFollowing;
      
      // Update all posts by this author locally
      setPosts(prev =>
        prev.map(post =>
          post.author?.id === authorId
            ? { ...post, isFollowed: newFollowState }
            : post
        )
      );

      // Dispatch custom window event to sync with right sidebar and other listeners
      window.dispatchEvent(new CustomEvent('follow-toggle', {
        detail: { authorId, isFollowed: newFollowState }
      }));
    } catch (err) {
      console.error(`Feed: Failed to ${action} author ${authorId}:`, err);
    }
  };

  const loadMorePosts = useCallback(() => {
    if (isLoading || !hasMore) return;
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const newPosts = samplePosts.map((post) => ({
        ...post,
        id: post.id + Math.random() * 1000,
        author: post.author,
        likes: post.likes + Math.floor(Math.random() * 100),
      }));
      setPosts((prev) => [...prev, ...newPosts]);
      setIsLoading(false);

      // ✅ CHANGED: Debug log for posts after loading more
      console.log('Feed: Appended more posts:', newPosts);
    }, 500);
  }, [isLoading, hasMore]);

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.scrollHeight - 500
      ) {
        loadMorePosts();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadMorePosts]);

  return (
    <div className="space-y-6">
      {posts.map((post, index) => (
        <React.Fragment key={post.id}>
          <FeedPost
            post={post}
            onFollowToggle={(isFollowed) =>
              handleFollowToggle(post.id, post.author?.id, isFollowed)
            }
            onDelete={(deletedId) =>
              setPosts(prev => prev.filter(p => p.id !== deletedId))
            }
          />

          {/* ✅ CHANGED: Correct ad cycling logic using Math.floor(index / 6) % ads.length
              instead of index % ads.length, so every group of 6 posts cycles to the next ad
              in sequence rather than repeating based on the post's own index. */}
            {(index + 1) % 6 === 0 && ads.length > 0 && (
              <AdCard
                key={`ad-${post.id}`}
                ad={ads[Math.floor(index / 6) % ads.length]}
              />
            )}
        </React.Fragment>
      ))}
        
      {isLoading && (
        <div className="flex justify-center py-8">
          <div className="animate-spin">
            <div className={`h-8 w-8 rounded-full border-4 ${
              isDark ? 'border-gray-700 border-t-white' : 'border-slate-200 border-t-slate-900'
            }`} />
          </div>
        </div>
      )}

      {!hasMore && (
        <div className={`text-center py-8 transition-colors duration-200 ${
          isDark ? 'text-gray-400' : 'text-slate-600'
        }`}>
          <p className="font-semibold text-sm">You're all caught up!</p>
        </div>
      )}
    </div>
  );
}
