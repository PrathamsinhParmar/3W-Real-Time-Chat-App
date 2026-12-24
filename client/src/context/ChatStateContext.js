import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useAuth } from './AuthContext';
import { apiRequest } from '../services/api';
import { connectSocket, disconnectSocket, getSocket } from '../services/socket';

const ChatStateContext = createContext(null);

export function ChatStateProvider({ children }) {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [todayCount, setTodayCount] = useState(0);
  const [conversations, setConversations] = useState([]);
  const [messagesByTarget, setMessagesByTarget] = useState({});
  const [paginationByTarget, setPaginationByTarget] = useState({});
  const [roomOnlineMembers, setRoomOnlineMembers] = useState({});
  const [typingByTarget, setTypingByTarget] = useState({});
  const [greetedIds, setGreetedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('disconnected');

  const activeRoomRef = useRef(null);
  const typingTimeoutsRef = useRef({});

  const refreshAll = useCallback(async () => {
    if (!user?.token) return;
    setLoading(true);
    setError('');
    try {
      const [roomsRes, usersRes, convsRes] = await Promise.all([
        apiRequest('/rooms', { token: user.token }),
        apiRequest('/users/today', { token: user.token }),
        apiRequest('/conversations', { token: user.token }),
      ]);
      setRooms(roomsRes.rooms || []);
      setUsers(usersRes.users || []);
      setTodayCount(usersRes.todayCount || 0);
      setConversations(convsRes.conversations || []);
    } catch (err) {
      setError(err.message || 'Failed to load chat data.');
    } finally {
      setLoading(false);
    }
  }, [user?.token]);

  useEffect(() => {
    if (!user?.token) {
      disconnectSocket();
      setRooms([]);
      setUsers([]);
      setConversations([]);
      setMessagesByTarget({});
      setTypingByTarget({});
      setConnectionStatus('disconnected');
      return;
    }

    refreshAll();
    const socket = connectSocket(user.token);

    const handleConnect = () => {
      setConnectionStatus('connected');
      if (activeRoomRef.current) {
        socket.emit('joinRoom', { roomId: activeRoomRef.current });
      }
    };

    const handleDisconnect = () => {
      setConnectionStatus('reconnecting');
    };

    const handleOnlineUsers = ({ onlineUserIds = [] }) => {
      const onlineSet = new Set(onlineUserIds);
      setUsers((prev) => prev.map((u) => ({ ...u, online: onlineSet.has(u.id) })));
      setConversations((prev) =>
        prev.map((c) => ({
          ...c,
          participant: {
            ...c.participant,
            online: onlineSet.has(c.participant.id),
          },
        }))
      );
    };

    const handleChatMessage = (msg) => {
      const targetId = msg.roomId;
      if (!targetId) return;
      setMessagesByTarget((prev) => {
        const list = prev[targetId] || [];
        if (list.some((m) => m.id === msg.id)) return prev;
        return { ...prev, [targetId]: [...list, msg] };
      });
    };

    const handlePrivateMessage = ({
      conversationId,
      status,
      initiator,
      message,
    }) => {
      if (!conversationId || !message) return;

      setMessagesByTarget((prev) => {
        const list = prev[conversationId] || [];
        if (list.some((m) => m.id === message.id)) return prev;
        return { ...prev, [conversationId]: [...list, message] };
      });

      setConversations((prev) => {
        const exists = prev.some((c) => c.id === conversationId);
        if (!exists) {
          refreshAll();
          return prev;
        }
        return prev.map((c) => {
          if (c.id !== conversationId) return c;
          const isFromMe = message.senderId === user.id;
          const isInitiator = initiator === user.id;
          return {
            ...c,
            lastMessage: message.text,
            lastTime: new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            unreadCount: isFromMe ? c.unreadCount : (c.unreadCount || 0) + 1,
            status,
            requestDirection:
              status === 'pending'
                ? isInitiator
                  ? 'outgoing'
                  : 'incoming'
                : null,
          };
        });
      });
    };

    const handleRequestResponse = ({ conversationId, status }) => {
      setConversations((prev) => {
        if (status === 'rejected') {
          return prev.filter((c) => c.id !== conversationId);
        }
        return prev.map((c) =>
          c.id === conversationId
            ? { ...c, status: 'accepted', requestDirection: null }
            : c
        );
      });
    };

    const handleTyping = ({ roomId, conversationId, userId, username, isTyping }) => {
      if (userId === user.id) return;
      const targetId = roomId || conversationId;
      if (!targetId) return;

      if (typingTimeoutsRef.current[targetId]) {
        clearTimeout(typingTimeoutsRef.current[targetId]);
      }

      if (!isTyping) {
        setTypingByTarget((prev) => ({ ...prev, [targetId]: null }));
        return;
      }

      setTypingByTarget((prev) => ({ ...prev, [targetId]: username }));
      typingTimeoutsRef.current[targetId] = setTimeout(() => {
        setTypingByTarget((prev) => ({ ...prev, [targetId]: null }));
      }, 3000);
    };

    const handleRoomOnlineUsers = ({ roomId, users: onlineUsers, onlineCount }) => {
      setRoomOnlineMembers((prev) => ({ ...prev, [roomId]: onlineUsers || [] }));
      setRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, onlineCount } : r))
      );
    };

    const handleRoomCountUpdated = ({ roomId, onlineCount }) => {
      setRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, onlineCount } : r))
      );
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('onlineUsers', handleOnlineUsers);
    socket.on('chatMessage', handleChatMessage);
    socket.on('privateMessage', handlePrivateMessage);
    socket.on('requestResponse', handleRequestResponse);
    socket.on('typing', handleTyping);
    socket.on('roomOnlineUsers', handleRoomOnlineUsers);
    socket.on('roomCountUpdated', handleRoomCountUpdated);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('onlineUsers', handleOnlineUsers);
      socket.off('chatMessage', handleChatMessage);
      socket.off('privateMessage', handlePrivateMessage);
      socket.off('requestResponse', handleRequestResponse);
      socket.off('typing', handleTyping);
      socket.off('roomOnlineUsers', handleRoomOnlineUsers);
      socket.off('roomCountUpdated', handleRoomCountUpdated);
    };
  }, [user?.token, user?.id, refreshAll]);

  const loadMessages = useCallback(
    async (targetId, isPrivate = false, page = 1) => {
      if (!user?.token || !targetId) return;
      const endpoint = isPrivate
        ? `/messages/conversation/${targetId}?page=${page}&limit=50`
        : `/messages/room/${targetId}?page=${page}&limit=50`;

      const data = await apiRequest(endpoint, { token: user.token });
      setMessagesByTarget((prev) => {
        const existing = prev[targetId] || [];
        const incoming = data.messages || [];
        const merged =
          page === 1
            ? incoming
            : [
                ...incoming.filter((m) => !existing.some((e) => e.id === m.id)),
                ...existing,
              ];
        return { ...prev, [targetId]: merged };
      });
      setPaginationByTarget((prev) => ({
        ...prev,
        [targetId]: { page: data.page, hasMore: Boolean(data.hasMore) },
      }));
    },
    [user?.token]
  );

  const enterRoom = useCallback((roomId) => {
    activeRoomRef.current = roomId;
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit('joinRoom', { roomId });
    }
  }, []);

  const exitRoom = useCallback((roomId) => {
    if (activeRoomRef.current === roomId) {
      activeRoomRef.current = null;
    }
    const socket = getSocket();
    if (socket?.connected) {
      socket.emit('leaveRoom', { roomId });
    }
  }, []);

  const joinRoom = async (roomId) => {
    if (!user?.token) return;
    const data = await apiRequest(`/rooms/${roomId}/join`, {
      method: 'POST',
      token: user.token,
    });
    setRooms((prev) => prev.map((r) => (r.id === roomId ? data.room : r)));
  };

  const createRoom = async ({ name, description }) => {
    if (!user?.token) return null;
    const data = await apiRequest('/rooms', {
      method: 'POST',
      token: user.token,
      body: { name, description },
    });
    setRooms((prev) => [data.room, ...prev]);
    return data.room;
  };

  const greetUser = (targetUser) => {
    setGreetedIds((prev) =>
      prev.includes(targetUser.id) ? prev : [...prev, targetUser.id]
    );
  };

  const startOrOpenPrivateChat = async (targetUser) => {
    if (!user?.token) return null;
    const data = await apiRequest('/conversations', {
      method: 'POST',
      token: user.token,
      body: { targetUserId: targetUser.id },
    });
    const conv = data.conversation;
    setConversations((prev) => {
      if (prev.some((c) => c.id === conv.id)) return prev;
      return [conv, ...prev];
    });
    return conv;
  };

  const sendMessage = (targetId, text, isPrivate = false) => {
    const socket = getSocket();
    if (!socket?.connected) return;
    if (isPrivate) {
      socket.emit('privateMessage', { conversationId: targetId, text });
    } else {
      socket.emit('chatMessage', { roomId: targetId, text });
    }
  };

  const emitTyping = useCallback((targetId, isPrivate, isTyping) => {
    const socket = getSocket();
    if (!socket?.connected || !targetId) return;
    socket.emit(
      'typing',
      isPrivate
        ? { conversationId: targetId, isTyping }
        : { roomId: targetId, isTyping }
    );
  }, []);

  const respondToRequest = (convId, action) => {
    const socket = getSocket();
    if (!socket?.connected) return;
    socket.emit('requestResponse', { conversationId: convId, action });
  };

  const toggleFavourite = async (convId) => {
    if (!user?.token) return;
    const data = await apiRequest(`/conversations/${convId}/favourite`, {
      method: 'PATCH',
      token: user.token,
    });
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId ? { ...c, favourite: data.favourite } : c
      )
    );
  };

  const markRead = useCallback(
    async (convId) => {
      if (!user?.token) return;
      await apiRequest(`/conversations/${convId}/read`, {
        method: 'PATCH',
        token: user.token,
      }).catch(() => {});
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
      );
    },
    [user?.token]
  );

  const getOnlineMembers = useCallback(
    (roomId) => roomOnlineMembers[roomId] || [],
    [roomOnlineMembers]
  );

  return (
    <ChatStateContext.Provider
      value={{
        rooms,
        users,
        todayCount,
        conversations,
        messagesByTarget,
        paginationByTarget,
        typingByTarget,
        greetedIds,
        loading,
        error,
        connectionStatus,
        refreshAll,
        loadMessages,
        enterRoom,
        exitRoom,
        joinRoom,
        createRoom,
        greetUser,
        startOrOpenPrivateChat,
        sendMessage,
        emitTyping,
        respondToRequest,
        toggleFavourite,
        markRead,
        getOnlineMembers,
      }}
    >
      {children}
    </ChatStateContext.Provider>
  );
}

export function useChatState() {
  const ctx = useContext(ChatStateContext);
  if (!ctx) throw new Error('useChatState must be used inside ChatStateProvider');
  return ctx;
}
