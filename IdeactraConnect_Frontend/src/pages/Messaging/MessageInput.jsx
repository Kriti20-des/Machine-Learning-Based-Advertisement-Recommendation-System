import React, { useState, useRef, useEffect } from 'react';
import { Paperclip, Smile, Send } from 'lucide-react';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

const EMOJIS = ['😊', '😂', '👍', '🔥', '🚀', '🎉', '💡', '❤️', '👏', '👀', '💯'];

export default function MessageInput({ onSendMessage, onTyping, recipientName }) {
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);

  // Consume global app context safely
  const { isDark } = useApp();

  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    }
    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmojiPicker]);

  const handleSend = (e) => {
    if (e) e.preventDefault();
    if (!text.trim()) return;
    onSendMessage(text.trim());
    setText('');
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleChange = (e) => {
    setText(e.target.value);
    if (onTyping) {
      onTyping();
    }
  };

  const handleSelectEmoji = (emoji) => {
    setText((prev) => prev + emoji);
    setShowEmojiPicker(false);
  };

  const placeholderText = recipientName ? `Message ${recipientName}...` : "Write a message...";

  // Dynamic Theme Classes
  const formBgClass = isDark ? 'bg-[#1b1f23] border-gray-700' : 'bg-white border-slate-100';
  const iconBtnHover = isDark ? 'hover:bg-gray-800 hover:text-white text-gray-400' : 'hover:bg-slate-100 hover:text-slate-800 text-slate-500';
  const activeEmojiBtn = isDark ? 'bg-gray-800 text-white' : 'bg-slate-100 text-[#0f172a]';
  const emojiPickerBg = isDark ? 'bg-[#1b1f23] border-gray-700' : 'bg-white border-slate-200';
  const emojiHoverBg = isDark ? 'hover:bg-gray-800' : 'hover:bg-slate-50';
  
  const inputBgClass = isDark 
    ? 'border-gray-700 bg-gray-800 text-white placeholder-gray-400 focus:border-gray-600 focus:bg-gray-900' 
    : 'border-slate-200 bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-slate-350 focus:bg-white';

  const sendBtnClass = isDark
    ? 'bg-blue-600 hover:bg-blue-500 disabled:bg-gray-800 disabled:text-gray-600'
    : 'bg-[#0B1736] hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400';

  return (
    <form onSubmit={handleSend} className={`relative flex items-center gap-3.5 border-t p-4 px-6 shadow-sm transition-colors duration-200 ${formBgClass}`}>
      {/* Attachment Button */}
      <button
        type="button"
        title="Attach file (UI only)"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${iconBtnHover}`}
      >
        <Paperclip className="h-5.5 w-5.5" />
      </button>

      {/* Emoji Button and Picker */}
      <div className="relative shrink-0 flex items-center" ref={emojiPickerRef}>
        <button
          type="button"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          title="Add Emoji"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${
            showEmojiPicker ? activeEmojiBtn : iconBtnHover
          }`}
        >
          <Smile className="h-5.5 w-5.5" />
        </button>

        {showEmojiPicker && (
          <div className={`absolute bottom-full left-0 z-50 mb-3 flex flex-wrap gap-2 w-52 rounded-2xl border p-3.5 shadow-xl animate-dropdown ${emojiPickerBg}`}>
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handleSelectEmoji(emoji)}
                className={`text-xl transition hover:scale-125 focus:outline-none p-1 rounded-lg ${emojiHoverBg}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Message Text Input */}
      <input
        type="text"
        value={text}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholderText}
        className={`flex-1 rounded-full border px-5 py-3 text-sm outline-none transition-all duration-200 focus:ring-4 focus:ring-slate-900/5 font-medium ${inputBgClass}`}
      />

      {/* Send Button */}
      <button
        type="submit"
        disabled={!text.trim()}
        title="Send message"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-all duration-200 hover:shadow-md active:scale-95 ${sendBtnClass}`}
      >
        <Send className="h-4.5 w-4.5" />
      </button>
    </form>
  );
}