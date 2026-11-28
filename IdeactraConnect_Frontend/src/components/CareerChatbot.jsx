import { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Trash2, 
  Minus, 
  X, 
  Send, 
  Sparkles, 
  FileText, 
  Briefcase, 
  Code, 
  Users, 
  BookOpen, 
  MessageSquare
} from 'lucide-react';
import api from '../services/api';
// 🌐 Import Global App Context safely
import { useApp } from '../context/AppContext';

export default function CareerChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  
  // Consume global app context safely
  const { isDark } = useApp();

  const chatEndRef = useRef(null);

  const suggestions = [
    { text: 'Improve My Resume', query: 'What are some resume and CV writing tips?' },
    { text: 'Interview Prep', query: 'What are common interview questions?' },
    { text: 'DSA Roadmap', query: 'Give me a roadmap for learning DSA' },
    { text: 'Project Ideas', query: 'What are some portfolio project ideas?' },
    { text: 'Placement Tips', query: 'How do I prepare for campus placements?' },
    { text: 'IdeactraConnect Tips', query: 'How can I optimize my IdeactraConnect profile?' }
  ];

  const categoryCards = [
    { 
      title: 'Resume Review', 
      desc: 'Optimize format & keywords', 
      query: 'Give me advice on making my resume ATS-friendly', 
      icon: FileText,
      color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400'
    },
    { 
      title: 'Interview prep', 
      desc: 'Practice technical & HR QA', 
      query: 'What are the best strategies to prepare for tech and HR interviews?', 
      icon: Briefcase,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
    },
    { 
      title: 'Project Ideas', 
      desc: 'Build web & ML portfolios', 
      query: 'Suggest some unique full stack project ideas that solve real problems', 
      icon: Code,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
    },
    { 
      title: 'Placement Tips', 
      desc: 'Ace campus recruitment drives', 
      query: 'How do I prepare for campus placements, aptitude tests, and DSA rounds?', 
      icon: BookOpen,
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400'
    },
    { 
      title: 'Networking', 
      desc: 'Build IdeactraConnect connections', 
      query: 'How can I network with recruiters and engineers on IdeactraConnect?', 
      icon: Users,
      color: 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
    }
  ];

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized, isTyping]);

  // Fetch history on initial open
  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const response = await api.get('/chat/history');
      const formatted = response.data.map(item => [
        { id: `u-${item.id}`, text: item.message, sender: 'user', timestamp: item.created_at },
        { id: `b-${item.id}`, text: item.response, sender: 'bot', timestamp: item.created_at }
      ]).flat();
      setMessages(formatted);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const toggleChat = () => {
    if (!isOpen && messages.length === 0) {
      fetchHistory();
    }
    setIsOpen(!isOpen);
    setIsMinimized(false);
  };

  const clearChat = () => {
    if (window.confirm("Are you sure you want to clear this conversation?")) {
      setMessages([]);
    }
  };

  const submitQuery = async (queryText) => {
    if (!queryText.trim()) return;

    // Append user message
    const userMsg = {
      id: `u-temp-${Date.now()}`,
      text: queryText,
      sender: 'user',
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const response = await api.post('/chat', { message: queryText });
      
      setTimeout(() => {
        const botMsg = {
          id: `b-temp-${Date.now()}`,
          text: response.data.reply,
          sender: 'bot',
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, botMsg]);
        setIsTyping(false);
      }, 700);

    } catch (error) {
      console.error('Chatbot request failed:', error);
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: `b-err-${Date.now()}`,
        text: "I couldn't reach the servers. Please check your connection or try again later.",
        sender: 'bot',
        timestamp: new Date().toISOString()
      }]);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const query = inputValue;
    setInputValue('');
    submitQuery(query);
  };

  const handleSuggestionClick = (queryText) => {
    submitQuery(queryText);
  };

  // Format response text to render code blocks, bullet points, and bold elements as JSX
  const formatMessageText = (text) => {
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(text)) !== null) {
      const textBefore = text.substring(lastIndex, match.index);
      const language = match[1];
      const codeContent = match[2];

      if (textBefore) {
        parts.push({ type: 'text', content: textBefore });
      }

      parts.push({ type: 'code', language, content: codeContent });
      lastIndex = codeBlockRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push({ type: 'text', content: text.substring(lastIndex) });
    }

    return parts.map((part, index) => {
      if (part.type === 'code') {
        return (
          <div key={index} className="my-3 overflow-x-auto rounded-[16px] border border-gray-700 bg-gray-900 p-4 text-left font-mono text-xs text-slate-200 shadow-sm">
            <div className="mb-1 flex justify-between text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              <span>{part.language || 'code'}</span>
            </div>
            <pre className="whitespace-pre">{part.content}</pre>
          </div>
        );
      }

      return part.content.split('\n').map((line, lineIdx) => {
        const isBullet = line.trim().startsWith('•');
        const isListDash = line.trim().startsWith('* ');
        const isCheck = line.trim().startsWith('✓') || line.trim().startsWith('✔');
        
        let content = line;
        if (isBullet) {
          content = line.replace('•', '').trim();
        } else if (isListDash) {
          content = line.replace('* ', '').trim();
        } else if (isCheck) {
          content = line.replace(/^[✓✔]/, '').trim();
        }

        const boldParts = content.split('**');
        const formattedLine = boldParts.map((boldPart, i) => {
          if (i % 2 === 1) {
            return <strong key={i} className={`font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{boldPart}</strong>;
          }
          return boldPart;
        });

        // If it's a list item, render it with a checkmark card style
        if (isBullet || isListDash || isCheck) {
          return (
            <div key={`${index}-${lineIdx}`} className={`flex items-start gap-2.5 my-2 p-3 rounded-[16px] border text-left shadow-sm transition-colors duration-150 ${
              isDark ? 'border-gray-700 bg-gray-800/60' : 'border-slate-200 bg-slate-50'
            }`}>
              <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mt-0.5">
                <span className="text-[11px] font-bold">✓</span>
              </div>
              <span className={`flex-1 text-xs font-semibold leading-relaxed ${isDark ? 'text-gray-200' : 'text-slate-700'}`}>{formattedLine}</span>
            </div>
          );
        }

        return (
          <p key={`${index}-${lineIdx}`} className={`my-1.5 text-xs leading-relaxed text-left font-medium ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
            {formattedLine}
          </p>
        );
      });
    });
  };

  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // Exact synchronized tokens matching JobsPage, QuickAccessSection and UserProfileCard standards
  const containerBgClass = isDark ? 'bg-[#1b1f23] border-gray-700 text-white' : 'bg-white border-slate-200 text-slate-900';
  const headerBgClass = isDark ? 'bg-[#1b1f23] border-gray-700' : 'bg-white border-slate-200';
  const messagesAreaBgClass = isDark ? 'bg-[#121212]' : 'bg-[#f5f5f7]';
  const welcomeBoxBgClass = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-slate-200';
  const categoryCardBgClass = isDark 
    ? 'border-gray-700 bg-gray-800/60 hover:bg-gray-800' 
    : 'border-slate-200 bg-white hover:bg-slate-50';
  const chipBgClass = isDark
    ? 'border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700'
    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50';
  const botBubbleClass = isDark
    ? 'bg-gray-800 text-gray-100 border border-gray-700 rounded-tl-none'
    : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none';
  const userBubbleClass = isDark
    ? 'bg-gray-700 text-white rounded-tr-none'
    : 'bg-[#0B1736] text-white rounded-tr-none';
  const subTextClass = isDark ? 'text-gray-400' : 'text-slate-500';
  const inputFooterBgClass = isDark ? 'bg-[#1b1f23] border-gray-700' : 'bg-white border-slate-200';
  const inputFieldClass = isDark
    ? 'border-gray-700 bg-gray-800 text-white placeholder:text-gray-400 focus:border-white focus:bg-gray-900'
    : 'border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white';
  const actionBtnClass = isDark ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-[#0B1736] hover:bg-slate-800 text-white';

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {/* Floating Chat Box */}
      {isOpen && !isMinimized && (
        <div className={`mb-4 flex h-[600px] w-[380px] flex-col overflow-hidden rounded-[28px] border shadow-xl transition-all duration-300 ease-in-out sm:w-[440px] max-h-[calc(100vh-120px)] max-w-[calc(100vw-32px)] animate-fadeIn ${containerBgClass}`}>
          {/* Header */}
          <div className={`flex items-center justify-between border-b px-5 py-4 ${headerBgClass}`}>
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#0B1736] text-white shadow-sm">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className={`text-sm font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Career Assistant
                  </h3>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </div>
                <p className={`text-[11px] font-semibold ${subTextClass}`}>Built-in career & placement advisor</p>
              </div>
            </div>
            
            {/* Header Actions */}
            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button 
                  type="button"
                  onClick={clearChat}
                  className={`rounded-[10px] p-2 transition-colors focus:outline-none ${
                    isDark ? 'text-gray-400 hover:text-rose-400 hover:bg-gray-800' : 'text-slate-400 hover:text-red-600 hover:bg-slate-100'
                  }`}
                  title="Clear conversation"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button 
                type="button"
                onClick={() => setIsMinimized(true)}
                className={`rounded-[10px] p-2 transition-colors focus:outline-none ${
                  isDark ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Minimize assistant"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button 
                type="button"
                onClick={toggleChat}
                className={`rounded-[10px] p-2 transition-colors focus:outline-none ${
                  isDark ? 'text-gray-400 hover:text-white hover:bg-gray-800' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-100'
                }`}
                title="Close assistant"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages List */}
          <div className={`flex-1 overflow-y-auto p-5 space-y-4 transition-colors ${messagesAreaBgClass}`}>
            {isLoadingHistory ? (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                <div className={`h-6 w-6 animate-spin rounded-full border-2 border-t-transparent ${
                  isDark ? 'border-white' : 'border-[#0B1736]'
                }`} />
                <span className={`text-xs font-semibold ${subTextClass}`}>Loading conversation...</span>
              </div>
            ) : messages.length === 0 ? (
              <div className="h-full overflow-y-auto pr-1 text-center py-2 space-y-5 custom-scrollbar">
                {/* Welcome Message */}
                <div className={`text-left p-5 rounded-[20px] border shadow-sm ${welcomeBoxBgClass}`}>
                  <h4 className={`text-sm font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Welcome back 👋</h4>
                  <p className={`text-xs mb-3 font-semibold ${subTextClass}`}>I'm your built-in mentor. Ask me questions or explore the cards below:</p>
                  
                  <div className="space-y-1.5">
                    {['Resume Reviews', 'Placement Preparation', 'Interview Guidance', 'DSA Roadmaps', 'Project Ideas', 'Career Planning'].map((item, idx) => (
                      <div key={idx} className={`flex items-center gap-2 text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full bg-blue-600`} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Suggested Category Cards */}
                <div className="space-y-2">
                  <p className={`text-left text-[11px] font-extrabold uppercase tracking-wider pl-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                    What would you like help with today?
                  </p>
                  <div className="grid grid-cols-1 gap-2.5">
                    {categoryCards.map((card, idx) => {
                      const IconComponent = card.icon;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSuggestionClick(card.query)}
                          className={`flex items-center gap-3.5 rounded-[16px] border p-3.5 text-left shadow-sm transition-all active:scale-[0.99] ${categoryCardBgClass}`}
                        >
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] ${card.color}`}>
                            <IconComponent className="h-5 w-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h5 className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{card.title}</h5>
                            <p className={`text-[11px] font-semibold truncate mt-0.5 ${subTextClass}`}>{card.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Suggestion Chips */}
                <div className="space-y-2 pt-2">
                  <p className={`text-left text-[11px] font-extrabold uppercase tracking-wider pl-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                    Suggested Questions
                  </p>
                  <div className="flex flex-wrap gap-2 justify-start">
                    {suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSuggestionClick(sug.query)}
                        className={`rounded-[12px] border px-3.5 py-2 text-xs font-bold transition-all text-left shadow-sm active:scale-95 ${chipBgClass}`}
                      >
                        {sug.text}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div 
                    key={msg.id} 
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fadeIn`}
                  >
                    <div className="max-w-[85%] flex flex-col items-end">
                      {/* Bubble */}
                      <div className={`rounded-[20px] px-4 py-3 text-xs shadow-sm ${
                        isUser ? `${userBubbleClass} text-left font-bold` : `${botBubbleClass} text-left font-medium`
                      }`}>
                        {isUser ? <p className="leading-relaxed font-bold">{msg.text}</p> : formatMessageText(msg.text)}
                      </div>
                      {/* Time */}
                      <span className={`text-[10px] mt-1 font-bold px-1.5 ${isDark ? 'text-gray-500' : 'text-slate-400'}`}>
                        {formatTime(msg.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start animate-fadeIn">
                <div className={`rounded-[20px] rounded-tl-none border px-4 py-3 text-sm shadow-sm flex items-center gap-1.5 h-9 ${
                  isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-slate-200'
                }`}>
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:-0.3s] ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:-0.15s] ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
                  <span className={`h-1.5 w-1.5 rounded-full animate-bounce ${isDark ? 'bg-gray-400' : 'bg-slate-400'}`} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSendMessage} className={`border-t p-4 flex gap-2.5 items-center ${inputFooterBgClass}`}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about placements, resumes, DSA, projects..."
              disabled={isTyping || isLoadingHistory}
              className={`flex-1 rounded-[12px] border px-4 py-2.5 text-xs font-semibold outline-none transition-all duration-200 ${inputFieldClass}`}
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isTyping || isLoadingHistory}
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md focus:outline-none ${actionBtnClass}`}
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Minimized Docked Bar */}
      {isOpen && isMinimized && (
        <div className={`mb-4 flex items-center justify-between w-[320px] rounded-[20px] border px-4 py-3 shadow-lg animate-slideUp ${containerBgClass}`}>
          <div className="flex items-center gap-2.5">
            <Compass className={`h-4.5 w-4.5 ${isDark ? 'text-blue-400' : 'text-[#0B1736]'}`} />
            <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>Career Assistant (Minimized)</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              type="button"
              onClick={() => setIsMinimized(false)}
              className={`text-xs font-bold hover:underline ${isDark ? 'text-blue-400' : 'text-[#0B1736]'}`}
            >
              Restore
            </button>
            <button 
              type="button"
              onClick={toggleChat}
              className={`${isDark ? 'text-gray-400 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Toggle Button (visible when chat box is closed) */}
      {(!isOpen || (isOpen && isMinimized)) && (
        <button
          type="button"
          onClick={toggleChat}
          className={`flex h-14 w-14 items-center justify-center rounded-full text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 ease-in-out border group focus:outline-none ${actionBtnClass}`}
          aria-label="Open assistant"
        >
          <div className="relative">
            <MessageSquare className="h-6 w-6" />
            <Sparkles className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-amber-300 animate-pulse" />
          </div>
        </button>
      )}
    </div>
  );
}