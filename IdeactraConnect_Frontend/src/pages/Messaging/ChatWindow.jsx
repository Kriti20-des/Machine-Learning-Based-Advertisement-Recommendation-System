import React, { useEffect, useRef } from 'react';
import { ChevronLeft, MessageSquare, ShieldAlert } from 'lucide-react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { getAvatarUrl } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ChatWindow({
  conversation,
  isBlocked,
  isMobile,
  onBack,
  onSendMessage,
  typingStatus,
  onTyping,
  currentUserId
}) {
  const bottomRef = useRef(null);

  // Consume global app context safely
  const { isDark } = useApp();

  // Auto-scroll to the latest message
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation?.messages, typingStatus]);

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headerBgClass = isDark ? 'bg-[#1b1f23] border-gray-700' : 'bg-white border-slate-100';
  const feedBgClass = isDark ? 'bg-[#121212]' : 'bg-slate-50/50';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const highlightBoxClass = isDark ? 'bg-gray-800/80 border-gray-700' : 'bg-slate-50 border-slate-100';

  if (!conversation) {
    // Empty State UI
    return (
      <div className={`flex h-full flex-col items-center justify-center rounded-3xl border p-8 text-center shadow-sm transition-colors duration-200 ${cardBgClass}`}>
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-950 to-[#0B1736] text-white mb-6 shadow-md">
          <MessageSquare className="h-7 w-7 text-cyan animate-pulse" />
        </div>
        <h3 className={`text-xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-950'}`}>Professional Messages</h3>
        <p className={`max-w-md text-sm font-medium leading-relaxed mb-6 ${subTextClass}`}>
          Connect, collaborate, and chat in real-time with other developers and creators. Choose a contact from the list on the left to start your conversation.
        </p>
        
        {/* Network messaging highlights */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md w-full pt-4 border-t ${isDark ? 'border-gray-700' : 'border-slate-100'}`}>
          <div className={`flex items-start gap-2.5 p-3 rounded-xl border text-left ${highlightBoxClass}`}>
            <span className="text-sm mt-0.5">🔒</span>
            <div>
              <p className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Secure Chats</p>
              <p className={`text-[10px] mt-0.5 ${subTextClass}`}>Messages are privately visible only to participants.</p>
            </div>
          </div>
          
          <div className={`flex items-start gap-2.5 p-3 rounded-xl border text-left ${highlightBoxClass}`}>
            <span className="text-sm mt-0.5">⚡</span>
            <div>
              <p className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>Real-Time Sync</p>
              <p className={`text-[10px] mt-0.5 ${subTextClass}`}>Instant message dispatch and live online states.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { user, messages } = conversation;
  
  // initials fallback
  const initials = user.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <div className={`flex h-full flex-col rounded-3xl border overflow-hidden shadow-sm transition-colors duration-200 ${cardBgClass}`}>
      {/* Chat Header */}
      <div className={`flex items-center justify-between border-b px-4 py-3.5 ${headerBgClass}`}>
        <div className="flex items-center gap-3 min-w-0">
          {/* Mobile Back Button */}
          {isMobile && (
            <button
              type="button"
              onClick={onBack}
              className={`flex h-9 w-9 items-center justify-center rounded-full transition mr-1 shrink-0 ${
                isDark ? 'text-gray-300 hover:bg-gray-800 hover:text-white' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title="Go back to list"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          {/* User Info Avatar */}
          <div className="relative shrink-0">
            {user.profile_picture ? (
              <img
                src={getAvatarUrl(user.profile_picture)}
                alt={user.full_name}
                className="h-10 w-10 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-[#0B1736] flex items-center justify-center">
                <span className="text-white text-xs font-bold">{initials}</span>
              </div>
            )}
            <span
              className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full border-2 ${
                isDark ? 'border-[#1b1f23]' : 'border-white'
              } ${
                user.online ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
          </div>

          <div className="min-w-0">
            <p className={`truncate text-sm font-bold ${isDark ? 'text-white' : 'text-[#0f172a]'}`}>{user.full_name}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`h-2 w-2 rounded-full ${
                user.online ? 'bg-emerald-500' : 'bg-slate-400'
              }`} />
              <span className={`text-[10px] font-bold uppercase tracking-wider ${
                user.online ? 'text-emerald-500' : subTextClass
              }`}>
                {user.online ? 'ONLINE' : 'OFFLINE'}
              </span>
              {!user.online && user.lastActive && (
                <span className={`text-[10px] ${subTextClass}`}>• {user.lastActive}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages Feed */}
      <div className={`flex-1 overflow-y-auto p-5 custom-scrollbar transition-colors ${feedBgClass}`}>
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            isCurrentUser={String(msg.senderId) === String(currentUserId)}
            isPeerOnline={user.online}
          />
        ))}

        {/* Bouncing Typing Indicator */}
        {typingStatus && (
          <div className="flex w-full justify-start items-center gap-2 mb-3">
            <div className="shrink-0">
              {user.profile_picture ? (
                <img
                  src={getAvatarUrl(user.profile_picture)}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="h-7 w-7 rounded-full bg-[#0B1736] flex items-center justify-center text-[9px] text-white font-bold">
                  {initials}
                </div>
              )}
            </div>
            <div className={`flex items-center gap-1 rounded-full rounded-tl-none px-5 py-2.5 border shadow-soft ${
              isDark ? 'bg-gray-800 border-gray-700' : 'bg-slate-100 border-slate-200/50'
            }`}>
              <span className={`h-2 w-2 animate-bounce rounded-full [animation-delay:-0.3s] ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
              <span className={`h-2 w-2 animate-bounce rounded-full [animation-delay:-0.15s] ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
              <span className={`h-2 w-2 animate-bounce rounded-full ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Chat Footer / Input */}
      {isBlocked ? (
        <div className={`flex items-center justify-center gap-2 border-t p-4 text-center text-xs font-semibold select-none ${
          isDark ? 'border-gray-700 bg-rose-950/30 text-rose-300' : 'border-slate-100 bg-rose-50/50 text-rose-800'
        }`}>
          <ShieldAlert className="h-4.5 w-4.5 text-rose-500 shrink-0" />
          <span>You have blocked this connection. Unblock them in the profile panel to resume chat.</span>
        </div>
      ) : (
        <MessageInput 
          onSendMessage={onSendMessage} 
          onTyping={onTyping} 
          recipientName={user?.full_name?.split(' ')[0]}
        />
      )}
    </div>
  );
}