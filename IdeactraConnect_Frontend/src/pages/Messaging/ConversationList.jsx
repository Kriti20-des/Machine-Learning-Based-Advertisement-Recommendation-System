import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ConversationCard from './ConversationCard';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function ConversationList({
  conversations,
  activeId,
  onSelectConversation,
  searchQuery,
  setSearchQuery
}) {
  const navigate = useNavigate();
  const { wsStatus } = useAuth();
  
  // Consume global app context safely
  const { isDark } = useApp();

  // Filter conversations in real-time by user name or message contents
  const filteredConversations = conversations.filter((conv) => {
    const query = searchQuery.toLowerCase();
    const nameMatch = conv.user.full_name.toLowerCase().includes(query);
    const messageMatch = conv.messages.some((m) =>
      m.text.toLowerCase().includes(query)
    );
    return nameMatch || messageMatch;
  });

  // Dynamic Theme Styling Classes
  const cardBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const statusHeaderBg = isDark ? 'bg-gray-800/60 border-gray-700' : 'bg-slate-50/60 border-slate-100';
  const borderDivider = isDark ? 'border-gray-700' : 'border-slate-100';
  const inputBgClass = isDark 
    ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:border-gray-600 focus:bg-gray-900' 
    : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-500 focus:border-slate-300 focus:bg-white';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';

  return (
    <div className={`flex h-full flex-col rounded-3xl border overflow-hidden shadow-sm transition-colors duration-200 ${cardBgClass}`}>
      {/* Connection Status Bar (for debugging) */}
      <div className={`px-4 py-2 border-b flex items-center justify-between text-left select-none shrink-0 ${statusHeaderBg}`}>
        <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
          WebSocket Status
        </span>
        <div className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full shrink-0 ${
            wsStatus === 'connected' ? 'bg-emerald-500 animate-pulse' :
            wsStatus === 'connecting' || wsStatus === 'reconnecting' ? 'bg-amber-500 animate-pulse' :
            'bg-rose-500'
          }`} />
          <span className={`text-[10px] font-bold uppercase tracking-wider ${
            wsStatus === 'connected' ? 'text-emerald-500' :
            wsStatus === 'connecting' || wsStatus === 'reconnecting' ? 'text-amber-500' :
            'text-rose-500'
          }`}>
            {wsStatus === 'connected' ? 'CONNECTED' :
             wsStatus === 'reconnecting' ? 'RECONNECTING' :
             wsStatus === 'connecting' ? 'CONNECTING' :
             'DISCONNECTED'}
          </span>
        </div>
      </div>

      {/* Search Header */}
      <div className={`p-4 border-b ${borderDivider}`}>
        <div className="relative">
          <Search className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-slate-400'}`} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages..."
            className={`w-full rounded-[14px] border py-2.5 pl-9 pr-4 text-sm outline-none transition ${inputBgClass}`}
          />
        </div>
      </div>

      {/* Conversations Scroll Container */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5 custom-scrollbar">
        {conversations.length === 0 ? (
          <div className="p-8 text-center flex flex-col items-center justify-center h-full">
            <p className={`text-sm font-semibold mb-4 ${subTextClass}`}>No conversations yet</p>
            <button
              type="button"
              onClick={() => navigate('/network')}
              className={`px-4 py-2 rounded-[12px] text-xs font-bold transition shadow-sm ${
                isDark 
                  ? 'bg-blue-600 text-white hover:bg-blue-500' 
                  : 'bg-[#0B1736] text-white hover:bg-slate-800'
              }`}
            >
              Start Networking
            </button>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className={`p-6 text-center text-sm font-medium ${subTextClass}`}>
            No results found
          </div>
        ) : (
          filteredConversations.map((conv) => (
            <ConversationCard
              key={conv.id}
              conversation={conv}
              isActive={conv.id === activeId}
              onClick={() => onSelectConversation(conv.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}