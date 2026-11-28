import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { formatMessageTimestamp } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function MessageBubble({ message, isCurrentUser, isPeerOnline }) {
  // Consume global app context safely
  const { isDark } = useApp();

  React.useEffect(() => {
    console.log(`[Debug] Message rendered: ID=${message.id}, content="${message.text ? message.text.substring(0, 30) : ''}"`);
  }, [message.id, message.text]);

  // Format checkmark status
  const renderReadIndicator = () => {
    if (!isCurrentUser) return null;
    if (message.sending) {
      return (
        <span className="text-[9px] text-slate-400 font-bold tracking-wide italic shrink-0">
          Sending...
        </span>
      );
    }
    if (message.read) {
      return (
        <CheckCheck className="h-3.5 w-3.5 text-cyan shrink-0" title="Read" />
      );
    }
    if (isPeerOnline) {
      return (
        <CheckCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" title="Delivered" />
      );
    }
    return (
      <Check className="h-3.5 w-3.5 text-slate-400 shrink-0" title="Sent" />
    );
  };

  // Dynamic Theme Styling Classes for message bubbles
  const outgoingBubbleClass = isDark
    ? 'bg-blue-600 text-white rounded-tr-none'
    : 'bg-[#0B1736] text-white rounded-tr-none';

  const incomingBubbleClass = isDark
    ? 'bg-gray-800 text-gray-100 rounded-tl-none border border-gray-700'
    : 'bg-slate-100 text-slate-850 rounded-tl-none border border-slate-200/60';

  const timestampTextClass = isCurrentUser
    ? (isDark ? 'text-blue-200' : 'text-slate-300')
    : (isDark ? 'text-gray-400 font-medium' : 'text-slate-500 font-medium');

  return (
    <div className={`flex w-full mb-4 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] sm:max-w-[70%] md:max-w-[65%] flex flex-col rounded-[20px] px-5 py-3 shadow-sm transition-opacity duration-150 ${
          message.sending ? 'opacity-70' : 'opacity-100'
        } ${
          isCurrentUser ? outgoingBubbleClass : incomingBubbleClass
        }`}
      >
        {/* Message Text */}
        <p className="text-sm leading-relaxed whitespace-pre-wrap break-words pr-1">{message.text}</p>

        {/* Status Row */}
        <div className="flex items-center justify-end gap-1.5 mt-1.5 text-[10px] select-none">
          <span className={timestampTextClass}>
            {formatMessageTimestamp(message.created_at || message.timestamp)}
          </span>
          {renderReadIndicator()}
        </div>
      </div>
    </div>
  );
}