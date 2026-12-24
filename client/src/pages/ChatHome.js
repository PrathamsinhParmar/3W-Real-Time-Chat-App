import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Hash,
  Headphones,
  LogOut,
  MessageCircle,
  MessageSquare,
  Search,
  ShieldCheck,
  Smile,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChatState } from '../context/ChatStateContext';
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import FilterTabs from '../components/FilterTabs';
import ChatList from '../components/ChatList';
import RoomList from '../components/RoomList';
import UserList from '../components/UserList';
import Avatar from '../components/Avatar';
import { ErrorState, LoadingState } from '../components/StateFeedback';
import './ChatHome.css';

const HOME_TABS = [
  { id: 'chats', label: 'Your Chats', icon: MessageSquare },
  { id: 'rooms', label: 'Rooms', icon: Users },
  { id: 'users', label: "Today's", icon: UserCheck },
  { id: 'support', label: 'Support', icon: ShieldCheck },
];

const CHAT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'unread', label: 'Unread' },
  { id: 'favourites', label: 'Favourites' },
];

export default function ChatHome() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    rooms,
    users,
    todayCount,
    conversations,
    greetedIds,
    loading,
    error,
    connectionStatus,
    refreshAll,
    joinRoom,
    createRoom,
    greetUser,
    startOrOpenPrivateChat,
  } = useChatState();

  const [activeTab, setActiveTab] = useState('chats');
  const [chatFilter, setChatFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [roomDesc, setRoomDesc] = useState('');

  const query = search.trim().toLowerCase();

  const filteredChats = useMemo(() => {
    return conversations.filter((c) => {
      if (chatFilter === 'accepted' && c.status !== 'accepted') return false;
      if (chatFilter === 'unread' && c.unreadCount === 0) return false;
      if (chatFilter === 'favourites' && !c.favourite) return false;
      if (query) {
        const matchName = (c.participant?.name || c.participant?.displayName || '')
          .toLowerCase()
          .includes(query);
        const matchUser = (c.participant?.username || '')
          .toLowerCase()
          .includes(query);
        return matchName || matchUser;
      }
      return true;
    });
  }, [conversations, chatFilter, query]);

  const filteredRooms = useMemo(() => {
    if (!query) return rooms;
    return rooms.filter(
      (r) =>
        (r.name || '').toLowerCase().includes(query) ||
        (r.description || '').toLowerCase().includes(query)
    );
  }, [rooms, query]);

  const filteredUsers = useMemo(() => {
    if (!query) return users;
    return users.filter(
      (u) =>
        (u.name || u.displayName || '').toLowerCase().includes(query) ||
        (u.username || '').toLowerCase().includes(query)
    );
  }, [users, query]);

  const unreadTotal = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  );

  const onlineTotal = useMemo(
    () => users.filter((u) => u.online).length,
    [users]
  );

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    const created = await createRoom({ name: roomName, description: roomDesc });
    setRoomName('');
    setRoomDesc('');
    setShowCreateModal(false);
    if (created) navigate(`/room/${created.id}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query) {
      setActiveTab('users');
    }
  };

  const handleNavSelect = (navId) => {
    if (navId === 'home' || navId === 'chat') setActiveTab('chats');
    if (navId === 'rooms') setActiveTab('rooms');
    if (navId === 'online') setActiveTab('users');
    if (navId === 'profile') setShowProfileModal(true);
  };

  const activeNav =
    activeTab === 'rooms'
      ? 'rooms'
      : activeTab === 'users'
      ? 'online'
      : 'chat';

  const shortcuts = [
    {
      id: 'unread',
      label: 'Unread',
      sub: 'Messages',
      color: '#EC4899',
      icon: MessageCircle,
      badge: unreadTotal > 0 ? unreadTotal : null,
      count: unreadTotal,
      onClick: () => {
        setActiveTab('chats');
        setChatFilter('unread');
      },
    },
    {
      id: 'chats',
      label: 'Your',
      sub: 'Chats',
      color: '#22C55E',
      icon: Users,
      count: conversations.length,
      onClick: () => {
        setActiveTab('chats');
        setChatFilter('all');
      },
    },
    {
      id: 'online',
      label: 'Online Now',
      sub: 'Active Users',
      color: '#F97316',
      icon: UserPlus,
      count: onlineTotal,
      onClick: () => setActiveTab('users'),
    },
    {
      id: 'create',
      label: 'Create Room',
      sub: 'Start group',
      color: '#A855F7',
      icon: Smile,
      onClick: () => setShowCreateModal(true),
    },
    {
      id: 'help',
      label: 'Chat With Us',
      sub: 'Need help?',
      color: '#6366F1',
      icon: Headphones,
      onClick: () => setActiveTab('support'),
    },
  ];

  return (
    <div className="chat-home">
      <Header
        title="Chat"
        user={user}
        onAvatarClick={() => setShowProfileModal(true)}
      />

      <main className="chat-home-content">
        <section className="hero-search-card" aria-label="Search community users and rooms">
          <div className="hero-search-top">
            <span className="hero-search-badge">
              <Users size={21} />
            </span>
            <div className="hero-search-copy">
              <h2 className="hero-search-title">Chat with Community Users</h2>
              <p className="hero-search-sub">
                Search users and rooms to start chatting instantly.
              </p>
            </div>
            <ChevronRight size={18} className="hero-search-chevron" />
          </div>

          <form className="search-box" onSubmit={handleSearchSubmit}>
            <Search size={16} className="search-box-icon" />
            <input
              type="search"
              className="search-input"
              placeholder="Search by name or username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search by name or username"
            />
            <button type="submit" className="search-go-btn" aria-label="Search">
              <ChevronRight size={17} />
            </button>
          </form>
        </section>

        <div
          className="today-banner"
          role="button"
          tabIndex={0}
          onClick={() => setActiveTab('users')}
          onKeyDown={(e) => e.key === 'Enter' && setActiveTab('users')}
          style={{ cursor: 'pointer' }}
        >
          <div className="today-banner-left">
            <Users size={20} color="#22C55E" style={{ flexShrink: 0 }} />
            <div>
              <div className="today-banner-title">
                {todayCount} {todayCount === 1 ? 'user' : 'users'} joined today
              </div>
              <div className="today-banner-sub">Be part of our growing community!</div>
            </div>
          </div>

          <span className="today-banner-divider" />

          <div className="today-banner-right">
            <Clock size={14} />
            <span>Resets daily at 12:00 AM</span>
          </div>
        </div>

        <div className="shortcuts-row" aria-label="Quick shortcuts">
          {shortcuts.map(
            ({ id, label, sub, color, icon: Icon, badge, count, onClick }) => (
              <button key={id} type="button" className="shortcut-card" onClick={onClick}>
                <div className="shortcut-card-top">
                  <span className="shortcut-icon" style={{ background: color }}>
                    <Icon size={17} />
                    {badge ? <span className="shortcut-badge">{badge}</span> : null}
                  </span>
                  {typeof count === 'number' && (
                    <span className="shortcut-count">
                      {count}
                      <ChevronRight size={13} color="var(--text-muted)" />
                    </span>
                  )}
                </div>
                <div>
                  <div
                    className="shortcut-label"
                    style={id === 'unread' ? { color: '#EC4899' } : undefined}
                  >
                    {label}
                  </div>
                  <div className="shortcut-sub">{sub}</div>
                </div>
              </button>
            )
          )}
        </div>

        <div className="home-tabs" role="tablist" aria-label="Chat sections">
          {HOME_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              className={`home-tab ${activeTab === id ? 'active' : ''}`}
              onClick={() => setActiveTab(id)}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {connectionStatus === 'reconnecting' && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(249, 115, 22, 0.14)',
              color: 'var(--color-orange)',
              fontSize: 12,
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            Reconnecting to live server...
          </div>
        )}

        {loading && !rooms.length && !conversations.length && (
          <LoadingState message="Loading your chats and rooms..." />
        )}

        {error && !loading && <ErrorState message={error} onRetry={refreshAll} />}

        {!loading && !error && activeTab === 'chats' && (
          <>
            <FilterTabs
              options={CHAT_FILTERS}
              active={chatFilter}
              onChange={setChatFilter}
            />
            <ChatList
              conversations={filteredChats}
              onSelectChat={(conv) => navigate(`/dm/${conv.id}`)}
            />
          </>
        )}

        {!loading && !error && activeTab === 'rooms' && (
          <RoomList
            rooms={filteredRooms}
            onOpenRoom={(r) => navigate(`/room/${r.id}`)}
            onJoinRoom={async (r) => {
              await joinRoom(r.id);
              navigate(`/room/${r.id}`);
            }}
            onOpenCreate={() => setShowCreateModal(true)}
          />
        )}

        {!loading && !error && activeTab === 'users' && (
          <UserList
            users={filteredUsers}
            greetedIds={greetedIds}
            onGreet={greetUser}
            onStartChat={async (u) => {
              const conv = await startOrOpenPrivateChat(u);
              if (conv) navigate(`/dm/${conv.id}`);
            }}
          />
        )}

        {activeTab === 'support' && (
          <section className="support-card" aria-label="Support and help">
            <div className="support-item">
              <h4>How do private chat requests work?</h4>
              <p>
                Sending your first message to a new user creates a pending request.
                They can accept or reject before you can exchange more messages.
              </p>
            </div>
            <div className="support-item">
              <h4>Joining &amp; creating rooms</h4>
              <p>
                Open the Rooms tab or tap Create Room to start a topic channel
                with live online counts.
              </p>
            </div>
            <div className="support-item">
              <h4>Need help?</h4>
              <p>
                Reach out in the General Lounge room or email support@3wchat.app.
              </p>
            </div>
          </section>
        )}
      </main>

      <BottomNav
        activeNav={activeNav}
        onSelectNav={handleNavSelect}
        onNewChat={() => setShowNewChatModal(true)}
      />

      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17 }}>Create Room</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleCreateRoom}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <input
                type="text"
                className="text-input"
                style={{ paddingLeft: 12 }}
                placeholder="Room name (e.g. Weekend Builders)"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                required
                autoFocus
              />
              <input
                type="text"
                className="text-input"
                style={{ paddingLeft: 12 }}
                placeholder="Short description"
                value={roomDesc}
                onChange={(e) => setRoomDesc(e.target.value)}
              />
              <button type="submit" className="primary-btn">
                <Hash size={16} />
                <span>Create &amp; Open</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {showNewChatModal && (
        <div className="modal-backdrop" onClick={() => setShowNewChatModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17 }}>Start New Chat</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowNewChatModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <UserList
              users={users}
              greetedIds={greetedIds}
              onGreet={greetUser}
              onStartChat={async (u) => {
                const conv = await startOrOpenPrivateChat(u);
                setShowNewChatModal(false);
                if (conv) navigate(`/dm/${conv.id}`);
              }}
            />
          </div>
        </div>
      )}

      {showProfileModal && (
        <div className="modal-backdrop" onClick={() => setShowProfileModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17 }}>Your Profile</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowProfileModal(false)}
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
              <Avatar
                name={user?.displayName || user?.username}
                color={user?.avatarColor}
                size={48}
                online
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>
                  {user?.displayName || user?.username}
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  @{user?.username} · {user?.isGuest ? 'Guest' : 'Registered'}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="primary-btn"
              style={{ width: '100%', background: 'var(--color-danger)' }}
              onClick={() => {
                setShowProfileModal(false);
                logout();
              }}
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
