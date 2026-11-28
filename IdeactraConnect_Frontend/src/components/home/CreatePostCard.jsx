import { FileText, Image as ImageIcon, Video, Lightbulb, BarChart3, Upload, X } from 'lucide-react';
import { useState, useRef } from 'react';
import api, { resolveMediaUrl } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function CreatePostCard() {
  const [activeTab, setActiveTab] = useState('text');
  const [content, setContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  
  // Media Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  // Project Tab State
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectLink, setProjectLink] = useState('');

  // Poll Tab State
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '', '']);

  const { user } = useAuth();
  const { isDark, profileData } = useApp();

  const activeName = user?.full_name || profileData?.name || profileData?.full_name || 'User';

  const initials = activeName
    ? activeName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const postTypes = [
    { id: 'text', icon: FileText, label: 'Text Post' },
    { id: 'image', icon: ImageIcon, label: 'Image' },
    { id: 'video', icon: Video, label: 'Video' },
    { id: 'project', icon: Lightbulb, label: 'Project' },
    { id: 'poll', icon: BarChart3, label: 'Poll' },
  ];

  // Handle File Drag / File Selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Main Submit Handler
  const handlePost = async () => {
    if (isPosting) return;

    let payloadContent = content.trim();

    // Custom formatting for Projects & Polls if submitted from those tabs
    if (activeTab === 'project') {
      if (!projectTitle.trim()) {
        alert('Please enter a project title.');
        return;
      }
      payloadContent = `🚀 **Project Showcase: ${projectTitle.trim()}**\n\n${projectDesc.trim()}\n\n${projectLink.trim() ? `🔗 Demo Link: ${projectLink.trim()}` : ''}`;
    } else if (activeTab === 'poll') {
      const validOptions = pollOptions.filter(opt => opt.trim());
      if (!pollQuestion.trim() || validOptions.length < 2) {
        alert('Please enter a question and at least 2 poll options.');
        return;
      }
      payloadContent = `📊 **Poll: ${pollQuestion.trim()}**\n\n` + validOptions.map((opt, i) => `${i + 1}. ${opt.trim()}`).join('\n');
    }

    if (!payloadContent && !selectedFile) {
      alert('Please enter post content or attach a file.');
      return;
    }

    try {
      setIsPosting(true);

      let response;
      if (selectedFile) {
        const formData = new FormData();
        formData.append('content', payloadContent);
        formData.append('file', selectedFile);
        
        response = await api.post('/posts/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        response = await api.post('/posts', { content: payloadContent });
      }

      console.log('CreatePostCard: Post created successfully:', response.data);
      
      // Reset forms
      setContent('');
      clearFile();
      setProjectTitle('');
      setProjectDesc('');
      setProjectLink('');
      setPollQuestion('');
      setPollOptions(['', '', '']);
      setActiveTab('text');

      // Dispatch event to refresh live Feed
      window.dispatchEvent(new CustomEvent('post-created', {
        detail: response.data
      }));
    } catch (err) {
      console.error('CreatePostCard: Failed to create post:', err);
      alert('Failed to create post. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && activeTab === 'text') {
      e.preventDefault();
      handlePost();
    }
  };

  // Exact Dashboard Styling Tokens matching JobsPage and QuickAccessSection
  const cardBg = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const inputBg = isDark 
    ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400 focus:border-white focus:bg-gray-900' 
    : 'bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:bg-white';
  const borderDivider = isDark ? 'border-gray-700' : 'border-slate-200';
  const tabActive = isDark ? 'bg-gray-700 text-white' : 'bg-[#0B1736] text-white';
  const tabInactive = isDark ? 'bg-gray-800/60 text-gray-300 hover:bg-gray-800 border border-gray-700' : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-transparent';
  const primaryBtn = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';
  const secondaryBtn = isDark ? 'border-gray-700 text-gray-300 hover:bg-gray-800' : 'border-slate-200 text-slate-600 hover:bg-slate-50';
  const dragBoxBg = isDark ? 'border-gray-700 bg-gray-800/40 hover:border-gray-600' : 'border-slate-300 hover:border-slate-400';

  return (
    <div className={`rounded-[28px] border shadow-sm p-6 mb-6 transition-colors duration-200 ${cardBg}`}>
      {/* Profile & Quick Input Section */}
      <div className="flex items-center gap-4 mb-6">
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
        <div className="flex-1">
          <input
            type="text"
            placeholder="Start a post, share an idea..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isPosting}
            className={`w-full px-4 py-3 rounded-[12px] border outline-none text-sm font-medium transition ${inputBg}`}
          />
        </div>
      </div>

      {/* Hidden File Input Component */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept={activeTab === 'video' ? 'video/*' : 'image/*'}
        className="hidden"
      />

      {/* Post Type Tabs */}
      <div className={`flex gap-2.5 border-t pt-4 overflow-x-auto ${borderDivider}`}>
        {postTypes.map((type) => {
          const Icon = type.icon;
          const isActive = activeTab === type.id;
          return (
            <button
              key={type.id}
              type="button"
              onClick={() => {
                setActiveTab(type.id);
                if (type.id === 'image' || type.id === 'video') {
                  fileInputRef.current?.click();
                }
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-[12px] font-bold text-xs transition shrink-0 ${
                isActive ? tabActive : tabInactive
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{type.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content Render Area */}
      <div className="mt-4">
        {/* TEXT TAB */}
        {activeTab === 'text' && (
          <div>
            <textarea
              placeholder="What's on your mind? Share your thoughts, ideas, or ask a question..."
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              disabled={isPosting}
              className={`w-full px-4 py-3 rounded-[12px] border outline-none resize-none text-sm font-medium transition ${inputBg}`}
            />
            <div className="flex justify-end gap-3 mt-4">
              <button 
                type="button"
                onClick={() => setContent('')} 
                disabled={isPosting || !content.trim()}
                className={`px-5 py-2 rounded-[12px] border text-xs font-bold transition disabled:opacity-50 ${secondaryBtn}`}
              >
                Clear
              </button>
              <button 
                type="button"
                onClick={handlePost}
                disabled={isPosting || !content.trim()}
                className={`px-5 py-2 rounded-[12px] text-xs font-bold transition disabled:opacity-50 ${primaryBtn}`}
              >
                {isPosting ? 'Posting…' : 'Post'}
              </button>
            </div>
          </div>
        )}

        {/* IMAGE / VIDEO TAB */}
        {(activeTab === 'image' || activeTab === 'video') && (
          <div>
            {previewUrl ? (
              <div className="relative rounded-[16px] overflow-hidden max-h-72 bg-slate-900 flex items-center justify-center mb-4">
                {activeTab === 'video' ? (
                  <video src={previewUrl} controls className="max-h-72 w-auto object-contain" />
                ) : (
                  <img src={previewUrl} alt="Upload Preview" className="max-h-72 w-auto object-contain" />
                )}
                <button
                  type="button"
                  onClick={clearFile}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900 transition"
                  title="Remove attachment"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`py-8 px-4 rounded-[16px] border-2 border-dashed text-center cursor-pointer transition ${dragBoxBg}`}
              >
                <Upload className={`h-8 w-8 mx-auto mb-2 ${isDark ? 'text-gray-400' : 'text-slate-400'}`} />
                <p className={`font-bold text-sm ${isDark ? 'text-gray-200' : 'text-slate-700'}`}>
                  Click to attach {activeTab === 'video' ? 'video' : 'image'} file
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                  {activeTab === 'video' ? 'MP4, WebM up to 50MB' : 'PNG, JPG, GIF up to 10MB'}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-3 mt-4">
              <button 
                type="button"
                onClick={handlePost}
                disabled={isPosting || (!content.trim() && !selectedFile)}
                className={`px-5 py-2 rounded-[12px] text-xs font-bold transition disabled:opacity-50 ${primaryBtn}`}
              >
                {isPosting ? 'Uploading…' : 'Share Media'}
              </button>
            </div>
          </div>
        )}

        {/* PROJECT TAB */}
        {activeTab === 'project' && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Project Title"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-[12px] border text-sm font-medium outline-none ${inputBg}`}
            />
            <textarea
              placeholder="Describe what your project does..."
              rows={3}
              value={projectDesc}
              onChange={(e) => setProjectDesc(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-[12px] border text-sm font-medium outline-none resize-none ${inputBg}`}
            />
            <input
              type="text"
              placeholder="Project Link (e.g. GitHub or live demo)"
              value={projectLink}
              onChange={(e) => setProjectLink(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-[12px] border text-sm font-medium outline-none ${inputBg}`}
            />
            <div className="flex justify-end gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setActiveTab('text')}
                className={`px-4 py-2 rounded-[12px] border text-xs font-bold transition ${secondaryBtn}`}
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={handlePost}
                disabled={isPosting || !projectTitle.trim()}
                className={`px-5 py-2 rounded-[12px] text-xs font-bold transition disabled:opacity-50 ${primaryBtn}`}
              >
                {isPosting ? 'Posting…' : 'Showcase Project'}
              </button>
            </div>
          </div>
        )}

        {/* POLL TAB */}
        {activeTab === 'poll' && (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Ask a question..."
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              className={`w-full px-4 py-2.5 rounded-[12px] border text-sm font-medium outline-none ${inputBg}`}
            />
            {pollOptions.map((opt, i) => (
              <input
                key={i}
                type="text"
                placeholder={`Option ${i + 1} ${i >= 2 ? '(optional)' : ''}`}
                value={opt}
                onChange={(e) => {
                  const updated = [...pollOptions];
                  updated[i] = e.target.value;
                  setPollOptions(updated);
                }}
                className={`w-full px-4 py-2.5 rounded-[12px] border text-sm font-medium outline-none ${inputBg}`}
              />
            ))}
            <div className="flex justify-end gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setActiveTab('text')}
                className={`px-4 py-2 rounded-[12px] border text-xs font-bold transition ${secondaryBtn}`}
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={handlePost}
                disabled={isPosting || !pollQuestion.trim()}
                className={`px-5 py-2 rounded-[12px] text-xs font-bold transition disabled:opacity-50 ${primaryBtn}`}
              >
                {isPosting ? 'Posting…' : 'Create Poll'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}