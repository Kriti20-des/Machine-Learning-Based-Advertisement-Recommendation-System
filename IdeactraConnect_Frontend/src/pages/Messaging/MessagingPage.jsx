import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageShell from '../../components/PageShell';
import ConversationList from './ConversationList';
import ChatWindow from './ChatWindow';
import UserInfoPanel from './UserInfoPanel';
import api, { getToken } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { parseDate } from '../../services/utils';
// 🌐 Import Global App Context safely
import { useApp } from '../../context/AppContext';

export default function MessagingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const targetUserId = searchParams.get('userId');
  const { user: currentUser, fetchUnreadCounts, sendJsonMessage } = useAuth();

  // Consume global app context safely
  const { isDark } = useApp();

  const [conversations, setConversations] = useState([]);
  const [conversationsLoaded, setConversationsLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Follow/Block mock lists (UI-only)
  const [followedUserIds, setFollowedUserIds] = useState(new Set());
  const [blockedUserIds, setBlockedUserIds] = useState(new Set());
  
  // Track active typing indicator
  const [typingId, setTypingId] = useState(null);
  
  // Track window size for mobile view logic
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1200;
  const isDesktop = windowWidth >= 1200;

  const formatLastActive = (online, lastActiveTime) => {
    if (online) return null;
    if (!lastActiveTime) return null;
    const activeDate = parseDate(lastActiveTime);
    const diffMs = Date.now() - activeDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) {
      return 'active just now';
    } else if (diffMins < 60) {
      return `active ${diffMins}m ago`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `active ${hours}h ago`;
    } else {
      return `active ${activeDate.toLocaleDateString()}`;
    }
  };

  const sortConversations = (list) => {
    return [...list].sort((a, b) => {
      const aTime = a.lastMessage?.created_at || a.created_at || '';
      const bTime = b.lastMessage?.created_at || b.created_at || '';
      return new Date(bTime).getTime() - new Date(aTime).getTime();
    });
  };

  const mapServerConversation = (c) => {
    return {
      id: c.id,
      isBlocked: c.is_blocked,
      user: {
        id: c.other_participant.id,
        full_name: c.other_participant.full_name,
        username: c.other_participant.username,
        profile_picture: c.other_participant.profile_picture,
        online: c.other_participant.online,
        lastActive: formatLastActive(c.other_participant.online, c.other_participant.last_active),
        headline: c.other_participant.headline || 'IdeactraConnect Member',
        location: c.other_participant.location || '',
        mutualConnections: 0
      },
      unreadCount: c.unread_count,
      messages: [], // loaded on-demand
      lastMessage: c.last_message
    };
  };

  // 1. Fetch conversations list
  const fetchConversations = async (autoSelectId = null) => {
    try {
      const response = await api.get('/chat/conversations');
      const serverConvs = response.data || [];
      const mapped = serverConvs.map(mapServerConversation);
      const sorted = sortConversations(mapped);
      setConversations(sorted);
      setConversationsLoaded(true);

      // Auto-select on mount if possible
      if (autoSelectId) {
        setSelectedId(autoSelectId);
      } else if (sorted.length > 0 && !selectedId && !targetUserId && !isMobile) {
        setSelectedId(sorted[0].id);
      }
    } catch (err) {
      console.error("Failed to load conversations:", err);
      setConversationsLoaded(true);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      fetchConversations();
    }
  }, [currentUser?.id]);

  // 2. Fetch messages history for selected conversation
  const fetchMessages = async (convId) => {
    try {
      const response = await api.get(`/chat/messages/${convId}`);
      const serverMsgs = response.data || [];
      const mappedMsgs = serverMsgs.map(m => ({
        id: m.id,
        senderId: String(m.sender_id),
        text: m.content,
        created_at: m.created_at,
        timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        read: m.is_read
      }));

      setConversations(prev => prev.map(c => {
        if (c.id === convId) {
          return { ...c, messages: mappedMsgs };
        }
        return c;
      }));
    } catch (err) {
      console.error("Failed to load message history:", err);
    }
  };

  // 3. Handle parameter select or create conversation
  useEffect(() => {
    if (targetUserId && conversationsLoaded) {
      const found = conversations.find(c => String(c.user.id) === String(targetUserId));
      if (found) {
        setSelectedId(found.id);
        // Clear param
        setSearchParams({});
      } else {
        const createChat = async () => {
          try {
            const res = await api.post(`/chat/conversation/${targetUserId}`);
            const newConv = mapServerConversation(res.data);
            setConversations(prev => sortConversations([newConv, ...prev]));
            setSelectedId(newConv.id);
            setSearchParams({});
          } catch (err) {
            console.error("Failed to start conversation with connection:", err);
            alert("You can only message accepted connections!");
            setSearchParams({});
          }
        };
        createChat();
      }
    }
  }, [targetUserId, conversationsLoaded, conversations]);

  // 4. Listen to global WebSocket message events
  useEffect(() => {
    const handleLiveEvent = (e) => {
      const data = e.detail;
      console.log("[MessagingPage] WS Event Received:", data);

      if (data.type === 'message') {
        console.log("[Debug] Message received:", data);
        const newMsg = {
          id: data.id,
          senderId: String(data.sender_id),
          text: data.content,
          created_at: data.created_at,
          timestamp: new Date(data.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          read: data.is_read
        };

        // Append message to the matching conversation
        setConversations(prev => {
          const conversationExists = prev.some(c => c.id === data.conversation_id);
          if (!conversationExists) {
            fetchConversations(selectedId);
            return prev;
          }

          const updated = prev.map(c => {
            if (c.id === data.conversation_id) {
              const messageExists = c.messages.some(m => m.id === data.id);
              if (messageExists) {
                console.log("[Debug] Message already exists in state, ignoring WS append:", data.id);
                return c;
              }

              if (String(data.sender_id) === String(currentUser?.id)) {
                const optimisticIndex = c.messages.findIndex(m => m.sending && m.text === data.content);
                if (optimisticIndex !== -1) {
                  console.log("[Debug] Replacing optimistic message with real message from WS:", data.id);
                  const updatedMessages = [...c.messages];
                  updatedMessages[optimisticIndex] = newMsg;
                  return {
                    ...c,
                    messages: updatedMessages,
                    lastMessage: {
                      content: data.content,
                      created_at: data.created_at
                    }
                  };
                }
              }

              console.log("[Debug] Appending new message received from WS:", data.id);
              if (c.id === selectedId) {
                api.put(`/chat/read/${selectedId}`)
                  .then(() => fetchUnreadCounts())
                  .catch(err => {
                    console.error("Failed to mark message read on WS trigger:", err);
                  });
                return {
                  ...c,
                  messages: [...c.messages, newMsg],
                  lastMessage: {
                    content: data.content,
                    created_at: data.created_at
                  },
                  unreadCount: 0
                };
              } else {
                return {
                  ...c,
                  messages: [...c.messages, newMsg],
                  lastMessage: {
                    content: data.content,
                    created_at: data.created_at
                  },
                  unreadCount: c.unreadCount + 1
                };
              }
            }
            return c;
          });
          return sortConversations(updated);
        });
      } else if (data.type === 'read') {
        console.log("Read receipt received", data);
        setConversations(prev => prev.map(c => {
          if (c.id === data.conversation_id) {
            return {
              ...c,
              messages: c.messages.map(m => m.senderId === String(currentUser?.id) ? { ...m, read: true } : m)
            };
          }
          return c;
        }));
      } else if (data.type === 'typing') {
        if (String(data.sender_id) !== String(currentUser?.id)) {
          setTypingId(data.is_typing ? data.conversation_id : null);
        }
      } else if (data.type === 'status') {
        console.log("Presence update received", data);
        setConversations(prev => prev.map(c => {
          if (String(c.user.id) === String(data.user_id)) {
            return {
              ...c,
              user: {
                ...c.user,
                online: data.online,
                lastActive: formatLastActive(data.online, data.last_active)
              }
            };
          }
          return c;
        }));
      }
    };

    window.addEventListener('ws-message', handleLiveEvent);
    return () => {
      window.removeEventListener('ws-message', handleLiveEvent);
    };
  }, [currentUser?.id, selectedId, fetchUnreadCounts]);

  useEffect(() => {
    if (selectedId) {
      fetchMessages(selectedId);
      
      const markRead = async () => {
        try {
          await api.put(`/chat/read/${selectedId}`);
          setConversations(prev => prev.map(c => {
            if (c.id === selectedId) {
              return { ...c, unreadCount: 0 };
            }
            return c;
          }));
          fetchUnreadCounts();
        } catch (err) {
          console.error("Failed to mark messages as read:", err);
        }
      };
      markRead();
    }
  }, [selectedId, fetchUnreadCounts]);

  const handleSelectConversation = (id) => {
    setSelectedId(id);
    const selected = conversations.find(c => c.id === id);
    if (selected && selected.user.id !== targetUserId) {
      setSearchParams({});
    }
  };

  const handleSendMessage = async (text) => {
    if (!selectedId) return;
    
    console.log("[Frontend] handleSendMessage called with text:", text);
    const tempId = `temp-${Date.now()}`;
    const optimisticMsg = {
      id: tempId,
      senderId: String(currentUser.id),
      text: text,
      created_at: new Date().toISOString(),
      read: false,
      sending: true
    };
    console.log("[Debug] Message sent:", optimisticMsg);

    // 1. Optimistically append message to local state
    setConversations(prev => {
      const updated = prev.map(c => {
        if (c.id === selectedId) {
          return {
            ...c,
            messages: [...c.messages, optimisticMsg],
            lastMessage: {
              content: text,
              created_at: optimisticMsg.created_at
            }
          };
        }
        return c;
      });
      return sortConversations(updated);
    });

    try {
      const payload = {
        conversation_id: selectedId,
        content: text
      };
      console.log("[Frontend] Sending message payload to API:", payload);
      const response = await api.post('/chat/message', payload);
      console.log("[Frontend] Message successfully sent, response:", response.data);
      
      const realMsg = {
        id: response.data.id,
        senderId: String(response.data.sender_id),
        text: response.data.content,
        created_at: response.data.created_at,
        read: response.data.is_read
      };
      console.log("Message delivered", realMsg);

      // 2. Replace optimistic message with actual API response data
      setConversations(prev => {
        const updated = prev.map(c => {
          if (c.id === selectedId) {
            return {
              ...c,
              messages: c.messages.map(m => m.id === tempId ? realMsg : m),
              lastMessage: {
                content: response.data.content,
                created_at: response.data.created_at
              }
            };
          }
          return c;
        });
        return sortConversations(updated);
      });
    } catch (err) {
      console.error("[Frontend] Error in sendMessage API call:", err);
      const errorMsg = err.response?.data?.detail || err.message || "Unknown error";
      
      // Rollback optimistic message on error
      setConversations(prev => prev.map(c => {
        if (c.id === selectedId) {
          return {
            ...c,
            messages: c.messages.filter(m => m.id !== tempId)
          };
        }
        return c;
      }));
      
      alert(`Failed to send message: ${errorMsg}`);
    }

    // Reset typing status indicator over WebSocket
    if (isTypingRef.current) {
      isTypingRef.current = false;
      sendJsonMessage({
        type: "typing",
        conversation_id: selectedId,
        is_typing: false
      });
    }
  };

  const handleTyping = () => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      sendJsonMessage({
        type: "typing",
        conversation_id: selectedId,
        is_typing: true
      });
    }
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      sendJsonMessage({
        type: "typing",
        conversation_id: selectedId,
        is_typing: false
      });
      isTypingRef.current = false;
    }, 2000);
  };

  // Follow/Block toggles
  const handleToggleFollow = (userId) => {
    setFollowedUserIds(prev => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  };

  const handleToggleBlock = async (userId) => {
    try {
      const activeConversation = conversations.find(c => c.id === selectedId);
      if (activeConversation?.isBlocked) {
        await api.post(`/blocks/unblock/${userId}`);
      } else {
        await api.post(`/blocks/block/${userId}`);
      }
      await fetchConversations(selectedId);
    } catch (err) {
      console.error("Failed to toggle block status:", err);
    }
  };

  const activeConversation = conversations.find(c => c.id === selectedId);
  const activeUser = activeConversation?.user;
  const isUserBlocked = activeConversation?.isBlocked || false;
  const isUserFollowed = activeUser ? followedUserIds.has(activeUser.id) : false;

  const visibleConversations = conversations;

  return (
    <PageShell>
      <div className={`flex flex-col h-[calc(100vh-140px)] gap-6 transition-colors duration-200 ${
        isDark ? 'text-white' : 'text-slate-900'
      }`}>
        <div className="flex-1 flex overflow-hidden gap-6">
          {/* LEFT SIDEBAR: Conversation list */}
          {(!isMobile || !selectedId) && (
            <div className="w-full md:w-[300px] shrink-0 h-full flex flex-col">
              <ConversationList
                conversations={visibleConversations}
                activeId={selectedId}
                onSelectConversation={handleSelectConversation}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            </div>
          )}

          {/* CENTER CHAT WINDOW */}
          {(!isMobile || selectedId) && (
            <div className="flex-1 h-full flex flex-col min-w-0">
              <ChatWindow
                conversation={activeConversation}
                isBlocked={isUserBlocked}
                isMobile={isMobile}
                onBack={() => setSelectedId(null)}
                onSendMessage={handleSendMessage}
                typingStatus={typingId === selectedId}
                onTyping={handleTyping}
                currentUserId={currentUser?.id}
              />
            </div>
          )}

          {/* RIGHT SIDEBAR: User Info Panel */}
          {isDesktop && activeConversation && (
            <div className="w-[320px] shrink-0 h-full flex flex-col">
              <UserInfoPanel
                user={activeUser}
                isFollowing={isUserFollowed}
                onToggleFollow={() => handleToggleFollow(activeUser.id)}
                isBlocked={isUserBlocked}
                onToggleBlock={() => handleToggleBlock(activeUser.id)}
              />
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}