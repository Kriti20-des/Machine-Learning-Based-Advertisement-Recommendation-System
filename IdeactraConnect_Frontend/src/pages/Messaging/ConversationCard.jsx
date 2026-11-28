import React from 'react';
import { getAvatarUrl, formatConversationTime } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ConversationCard({ conversation, isActive, onClick }) {
  const { user, messages, unreadCount } = conversation;
  
  // Consume global app context safely
  const { isDark } = useApp();

  // Get last message in conversation history or fallback to the conversation's preloaded lastMessage
  const lastMessage = messages[messages.length - 1] || conversation.lastMessage;
  
  const lastText = lastMessage 
    ? (lastMessage.text || lastMessage.content || 'No messages yet') 
    : 'No messages yet';
    
  const lastTime = lastMessage 
    ? formatConversationTime(lastMessage.created_at || lastMessage.timestamp) 
    : '';

  // Get initials for fallback avatar
  const initials = user.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  // Dynamic Theme Styling Classes
  const activeBgClass = isDark 
    ? 'bg-gray-800/90 border-cyan text-white shadow-sm font-semibold' 
    : 'bg-slate-100/90 border-[#0B1736] shadow-sm font-semibold';

  const inactiveBgClass = isDark
    ? 'border-transparent hover:bg-gray-800/50'
    : 'border-transparent hover:bg-slate-50';

  const nameTextClass = isActive 
    ? (isDark ? 'text-cyan' : 'text-[#0B1736]') 
    : (isDark ? 'text-white' : 'text-slate-900');

  const previewTextClass = unreadCount > 0
    ? (isDark ? 'font-bold text-white' : 'font-bold text-slate-950')
    : (isDark ? 'text-gray-400 font-medium' : 'text-slate-500 font-medium');

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-start gap-3.5 p-4 rounded-[16px] transition duration-200 text-left cursor-pointer border-l-4 ${
        isActive ? activeBgClass : inactiveBgClass
      }`}
    >
      {/* Avatar Container */}
      <div className="relative flex-shrink-0">
        {user.profile_picture ? (
          <img
            src={getAvatarUrl(user.profile_picture)}
            alt={user.full_name}
            className={`h-12 w-12 rounded-full object-cover border shadow-sm ${
              isDark ? 'border-gray-700' : 'border-slate-200/80'
            }`}
          />
        ) : (
          <div className={`h-12 w-12 rounded-full bg-gradient-to-br from-slate-900 to-[#0B1736] flex items-center justify-center border shadow-sm ${
            isDark ? 'border-gray-700' : 'border-slate-200/80'
          }`}>
            <span className="text-white text-xs font-extrabold tracking-wider">{initials}</span>
          </div>
        )}
        
        {/* Status Dot */}
        <span
          className={`absolute -bottom-0.5 -right-0.5 block h-3.5 w-3.5 rounded-full border-2 ${
            isDark ? 'border-[#1b1f23]' : 'border-white'
          } ${
            user.online ? 'bg-emerald-500' : 'bg-slate-400'
          }`}
          title={user.online ? 'Online' : 'Offline'}
        />
      </div>

      {/* Info Container */}
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-center justify-between gap-1">
          <p className={`truncate text-sm font-bold ${nameTextClass}`}>
            {user.full_name}
          </p>
          <span className={`text-[10px] font-bold whitespace-nowrap uppercase tracking-wider ${
            isDark ? 'text-gray-400' : 'text-slate-400'
          }`}>
            {lastTime}
          </span>
        </div>

        <p className={`truncate text-xs mt-1 leading-normal ${previewTextClass}`}>
          {lastText}
        </p>
      </div>

      {/* Unread count badge */}
      {unreadCount > 0 && (
        <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-cyan px-1.5 text-[9px] font-black text-white shadow-soft shrink-0 mt-0.5 animate-pulse">
          {unreadCount}
        </span>
      )}
    </button>
  );
}