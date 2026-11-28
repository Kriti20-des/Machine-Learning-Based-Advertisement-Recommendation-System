import { Heart, MessageCircle, Share2, Bookmark, Trash2, Clock, Repeat2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { resolveMediaUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
// 🌐 Update import path to match where VerifiedBadge.jsx is stored
import VerifiedBadge from '../VerifiedBadge'; 
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function FeedPost({ post, onFollowToggle, onDelete, onUnsave }) {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  
  // Consume global app context safely
  const { isDark } = useApp();
  
  // Like states
  const [liked, setLiked] = useState(post.is_liked || false);
  const [likeCount, setLikeCount] = useState(post.likes_count || 0);

  // Repost states
  const [reposted, setReposted] = useState(post.is_reposted || false);
  const [repostCount, setRepostCount] = useState(post.reposts_count || 0);

  // Save / Bookmark states
  const [saved, setSaved] = useState(Boolean(post.is_saved));
  
  // Comment states
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentsCount, setCommentsCount] = useState(post.comments_count || 0);
  const [newComment, setNewComment] = useState('');
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentPosting, setCommentPosting] = useState(false);
  
  // Delete state
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync state if post prop updates (e.g. from parent re-render)
  useEffect(() => {
    setLiked(post.is_liked || false);
    setLikeCount(post.likes_count || 0);
    setCommentsCount(post.comments_count || 0);
    setReposted(post.is_reposted || false);
    setRepostCount(post.reposts_count || 0);

    if (typeof post.is_saved === 'boolean') {
      setSaved(post.is_saved);
    }
  }, [post]);

  const authorName = post.author?.full_name || (typeof post.author === 'string' ? post.author : 'Unknown');
  const initials = authorName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?';
  const authorVerification = post.author?.verification_status || post.author?.verificationStatus || '';

  const handleLike = async () => {
    const nextLiked = !liked;
    setLiked(nextLiked);
    setLikeCount(nextLiked ? likeCount + 1 : Math.max(0, likeCount - 1));
    try {
      if (nextLiked) {
        await api.post(`/posts/${post.id}/like`);
      } else {
        await api.delete(`/posts/${post.id}/like`);
      }
    } catch (err) {
      console.error('FeedPost: Failed to toggle like:', err);
      setLiked(liked);
      setLikeCount(likeCount);
    }
  };

  const handleRepost = async () => {
    const nextReposted = !reposted;
    setReposted(nextReposted);
    setRepostCount(nextReposted ? repostCount + 1 : Math.max(0, repostCount - 1));
    try {
      if (nextReposted) {
        await api.post(`/posts/${post.id}/repost`);
      } else {
        await api.delete(`/posts/${post.id}/repost`);
      }
    } catch (err) {
      console.error('FeedPost: Failed to toggle repost:', err);
      setReposted(reposted);
      setRepostCount(repostCount);
    }
  };

  const handleSave = async () => {
    const nextSaved = !saved;
    setSaved(nextSaved);
    try {
      if (nextSaved) {
        await api.post(`/posts/${post.id}/save`);
      } else {
        await api.delete(`/posts/${post.id}/save`);
        if (onUnsave) onUnsave();
      }
    } catch (err) {
      console.error('FeedPost: Failed to toggle save:', err);
      setSaved(saved);
    }
  };

  const handleCommentClick = async () => {
    const nextShow = !showComments;
    setShowComments(nextShow);
    if (nextShow && comments.length === 0) {
      try {
        setCommentsLoading(true);
        const response = await api.get(`/posts/${post.id}/comments`);
        setComments(response.data || []);
      } catch (err) {
        console.error('FeedPost: Failed to load comments:', err);
      } finally {
        setCommentsLoading(false);
      }
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || commentPosting) return;
    try {
      setCommentPosting(true);
      await api.post(`/posts/${post.id}/comment`, {
        content: newComment.trim()
      });
      setNewComment("");
 
      await new Promise(resolve => setTimeout(resolve, 500));
 
      const commentsResponse = await api.get(`/posts/${post.id}/comments`);
 
      setComments(commentsResponse.data);
      setCommentsCount(commentsResponse.data.length);
    } catch (err) {
      console.error('FeedPost: Failed to add comment:', err);
      alert('Failed to add comment. Please try again.');
    } finally {
      setCommentPosting(false);
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      setIsDeleting(true);
      await api.delete(`/posts/${post.id}`);
      if (onDelete) {
        onDelete(post.id);
      }
    } catch (err) {
      console.error('FeedPost: Failed to delete post:', err);
      alert('Failed to delete post. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const isAuthor = post.author?.id === currentUser?.id;
  const timeText = post.created_at ? new Date(post.created_at).toLocaleDateString(undefined, {
    hour: '2-digit',
    minute: '2-digit'
  }) : 'Just now';

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const borderDividerClass = isDark ? 'border-gray-700' : 'border-slate-200';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-600';
  const mutedTextClass = isDark ? 'text-gray-500' : 'text-slate-500';
  const commentBoxBgClass = isDark ? 'bg-gray-800' : 'bg-slate-50';
  const inputBgClass = isDark
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900'
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white';

  const actionBtnHover = isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-slate-50 text-slate-700';

  const followBtnClass = post.isFollowed
    ? (isDark ? 'bg-gray-800 text-gray-300 hover:bg-rose-950/40 hover:text-rose-400' : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600')
    : (isDark ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-[#0B1736] text-white hover:bg-slate-800');

  const commentSubmitBtnClass = isDark
    ? 'bg-blue-600 hover:bg-blue-500 text-white'
    : 'bg-slate-900 hover:bg-slate-800 text-white';

  const renderContentWithBold = (content = '') =>
    content.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
      const match = part.match(/^\*\*([^*]+)\*\*$/);
      if (match) {
        return <strong key={`${part}-${index}`}>{match[1]}</strong>;
      }
      return <span key={`${part}-${index}`}>{part}</span>;
    });

  return (
    <div className={`rounded-[28px] border shadow-sm p-6 mb-6 transition-colors duration-200 ${cardBgClass}`}>
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4 flex-1">
          {post.author?.profile_picture ? (
            <img
              src={resolveMediaUrl(post.author.profile_picture)}
              alt={authorName}
              onClick={() => post.author?.id && navigate(`/profile/${post.author.id}`)}
              className={`h-12 w-12 rounded-full object-cover border flex-shrink-0 cursor-pointer hover:opacity-95 transition ${
                isDark ? 'border-gray-700' : 'border-slate-200'
              }`}
            />
          ) : (
            <div 
              onClick={() => post.author?.id && navigate(`/profile/${post.author.id}`)}
              className="h-12 w-12 rounded-full bg-[#0B1736] flex items-center justify-center flex-shrink-0 cursor-pointer hover:opacity-95 transition"
            >
              <span className="text-white font-bold text-sm">{initials}</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 
                onClick={() => post.author?.id && navigate(`/profile/${post.author.id}`)}
                className={`font-semibold cursor-pointer transition truncate max-w-[200px] ${
                  isDark ? 'text-white hover:text-blue-400' : 'text-slate-900 hover:text-[#0B1736]'
                }`}
              >
                {authorName}
              </h4>
              
              {/* Verification Badge */}
              <VerifiedBadge status={authorVerification} className="w-4 h-4" />
              
              {/* Only show follow toggle for non-authors */}
              {!isAuthor && post.author?.id && (
                <button
                  type="button"
                  onClick={() => onFollowToggle && onFollowToggle(post.isFollowed)}
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full transition duration-150 ${followBtnClass}`}
                >
                  {post.isFollowed ? 'Following' : 'Follow'}
                </button>
              )}
            </div>
            <p className={`text-xs truncate ${subTextClass}`}>{post.author?.headline || 'IdeactraConnect Member'}</p>
            <div className={`flex items-center gap-1 text-[11px] mt-1 ${mutedTextClass}`}>
              <Clock className="h-3 w-3" />
              {timeText}
            </div>
          </div>
        </div>

        {/* Delete Post action button (only for author) */}
        {isAuthor && (
          <button 
            type="button"
            onClick={handleDeletePost}
            disabled={isDeleting}
            title="Delete post"
            className={`p-2 rounded-full transition disabled:opacity-50 ${
              isDark ? 'hover:bg-rose-950/40 text-gray-400 hover:text-rose-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-600'
            }`}
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className={`leading-relaxed text-sm whitespace-pre-wrap ${isDark ? 'text-gray-200' : 'text-slate-800'}`}>
          {renderContentWithBold(post.content)}
        </p>
      </div>

      {/* Post Image (if exists) */}
      {post.image_url && (
        <div className={`mb-4 rounded-[16px] overflow-hidden max-h-80 ${isDark ? 'bg-gray-800' : 'bg-slate-100'}`}>
          <img src={post.image_url} alt="post visual" className="w-full h-full object-contain" />
        </div>
      )}

      {/* Post Stats */}
      <div className={`flex items-center justify-between text-xs py-3 border-t border-b mb-4 ${subTextClass} ${borderDividerClass}`}>
        <div className="flex gap-4">
          <span className="font-semibold">{likeCount} Likes</span>
          <span 
            className={`font-semibold cursor-pointer transition ${isDark ? 'hover:text-white' : 'hover:text-slate-900'}`} 
            onClick={handleCommentClick}
          >
            {commentsCount} Comments
          </span>
          {repostCount > 0 && (
            <span className="font-semibold">{repostCount} Reposts</span>
          )}
        </div>
      </div>

      {/* Post Actions — Like · Comment · Repost · Save */}
      <div className="flex items-center justify-between gap-1">
        {/* Like */}
        <button
          type="button"
          onClick={handleLike}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-[12px] font-medium transition flex-1 justify-center ${
            liked
              ? (isDark ? 'bg-rose-950/40 text-rose-400 hover:bg-rose-900/60' : 'bg-red-50 text-red-600 hover:bg-red-100')
              : actionBtnHover
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
          <span className="text-sm hidden sm:inline">Like</span>
        </button>

        {/* Comment */}
        <button
          type="button"
          onClick={handleCommentClick}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-[12px] font-medium transition flex-1 justify-center ${
            showComments 
              ? (isDark ? 'bg-gray-800 text-white' : 'bg-slate-100 text-slate-900') 
              : actionBtnHover
          }`}
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-sm hidden sm:inline">Comment</span>
        </button>

        {/* Repost */}
        <button
          type="button"
          onClick={handleRepost}
          title={reposted ? 'Remove repost' : 'Repost'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-[12px] font-medium transition flex-1 justify-center ${
            reposted 
              ? (isDark ? 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-900/60' : 'bg-green-50 text-green-600 hover:bg-green-100')
              : actionBtnHover
          }`}
        >
          <Repeat2 className="h-4 w-4" />
          <span className="text-sm hidden sm:inline">Repost</span>
        </button>

        {/* Save / Bookmark */}
        <button
          type="button"
          onClick={handleSave}
          title={saved ? 'Unsave post' : 'Save post'}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-[12px] font-medium transition flex-1 justify-center ${
            saved 
              ? (isDark ? 'bg-blue-950/40 text-blue-400 hover:bg-blue-900/60' : 'bg-blue-50 text-blue-600 hover:bg-blue-100')
              : actionBtnHover
          }`}
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          <span className="text-sm hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
        </button>
      </div>

      {/* Collapsible Comments Section */}
      {showComments && (
        <div className={`mt-4 pt-4 border-t space-y-4 ${isDark ? 'border-gray-700/60' : 'border-slate-100'}`}>
          {/* New Comment Input */}
          <div className="flex gap-3">
            {currentUser?.profile_picture ? (
              <img
                src={resolveMediaUrl(currentUser.profile_picture)}
                alt="me"
                className={`h-8 w-8 rounded-full object-cover border shrink-0 ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-[#0B1736] flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">
                  {currentUser?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'}
                </span>
              </div>
            )}
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                disabled={commentPosting}
                className={`flex-1 px-4 py-2 text-sm rounded-xl border outline-none transition ${inputBgClass}`}
              />
              <button
                type="button"
                onClick={handleAddComment}
                disabled={commentPosting || !newComment.trim()}
                className={`px-4 py-2 text-sm font-semibold rounded-xl disabled:opacity-50 transition shrink-0 ${commentSubmitBtnClass}`}
              >
                Comment
              </button>
            </div>
          </div>

          {/* Comments List */}
          {commentsLoading ? (
            <div className="flex justify-center py-4">
              <div className={`animate-spin h-5 w-5 rounded-full border-2 ${
                isDark ? 'border-gray-700 border-t-blue-500' : 'border-slate-200 border-t-slate-900'
              }`} />
            </div>
          ) : comments.length === 0 ? (
            <p className={`text-xs text-center py-2 ${subTextClass}`}>No comments yet. Be the first to comment!</p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 custom-scrollbar">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-3 text-sm">
                  {comment.author?.profile_picture ? (
                    <img
                      src={resolveMediaUrl(comment.author.profile_picture)}
                      alt={comment.author.full_name}
                      className={`h-7 w-7 rounded-full object-cover border shrink-0 ${isDark ? 'border-gray-700' : 'border-slate-200'}`}
                    />
                  ) : (
                    <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${isDark ? 'bg-gray-800' : 'bg-slate-100'}`}>
                      <span className={`text-[10px] font-bold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
                        {comment.author?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?'}
                      </span>
                    </div>
                  )}
                  <div className={`flex-1 p-3 rounded-2xl ${commentBoxBgClass}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`font-semibold text-xs ${isDark ? 'text-white' : 'text-slate-900'}`}>{comment.author?.full_name}</span>
                      <span className={`text-[10px] ${mutedTextClass}`}>{new Date(comment.created_at).toLocaleDateString()}</span>
                    </div>
                    <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>{comment.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}