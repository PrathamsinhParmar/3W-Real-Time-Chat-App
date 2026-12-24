import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Hash, MoreVertical, Star, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useChatState } from '../context/ChatStateContext';
import Avatar from './Avatar';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import MessageInput from './MessageInput';
import OnlineUsersList from './OnlineUsersList';
import RequestBar from './RequestBar';
import { EmptyState, ErrorState, LoadingState } from './StateFeedback';
import './ChatRoom.css';

function getDateLabel(isoString) {
  const date = new Date(isoString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function ChatRoom({ type = 'room' }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    rooms,
    conversations,
    messagesByTarget,
    paginationByTarget,
    typingByTarget,
    connectionStatus,
    loadMessages,
    enterRoom,
    exitRoom,
    sendMessage,
    emitTyping,
    respondToRequest,
    toggleFavourite,
    markRead,
    getOnlineMembers,
    startOrOpenPrivateChat,
  } = useChatState();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');
  const messagesContainerRef = useRef(null);

  const isRoom = type === 'room';
  const room = isRoom ? rooms.find((r) => r.id === id) : null;
  const conversation = !isRoom ? conversations.find((c) => c.id === id) : null;
  const target = isRoom ? room : conversation;

  const messages = useMemo(
    () => (target ? messagesByTarget[target.id] || [] : []),
    [target, messagesByTarget]
  );

  const onlineMembers = useMemo(
    () => (isRoom && room ? getOnlineMembers(room.id) : []),
    [isRoom, room, getOnlineMembers]
  );

  const targetId = target?.id;
  const pagination = targetId ? paginationByTarget[targetId] : null;

  useEffect(() => {
    if (!targetId) return undefined;
    let active = true;
    setHistoryLoading(true);
    setHistoryError('');

    loadMessages(targetId, !isRoom, 1)
      .catch((err) => {
        if (active) setHistoryError(err.message || 'Failed to load messages.');
      })
      .finally(() => {
        if (active) setHistoryLoading(false);
      });

    if (isRoom) {
      enterRoom(targetId);
    }

    return () => {
      active = false;
      if (isRoom) {
        exitRoom(targetId);
      }
    };
  }, [targetId, isRoom, loadMessages, enterRoom, exitRoom]);

  useEffect(() => {
    if (!isRoom && conversation?.unreadCount > 0) {
      markRead(conversation.id);
    }
  }, [isRoom, conversation, markRead]);

  const typingUsername = targetId ? typingByTarget[targetId] : null;

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, typingUsername]);

  if (!target) {
    return (
      <div style={{ padding: 20 }}>
        <EmptyState
          title="Conversation not found"
          description="This chat or room may have been removed."
          action={
            <button
              type="button"
              className="create-room-btn"
              onClick={() => navigate('/chat')}
            >
              Back to Chat Home
            </button>
          }
        />
      </div>
    );
  }

  const isPendingPrivate = !isRoom && conversation.status === 'pending';
  const inputDisabled = isPendingPrivate;

  const handleSend = (text) => {
    sendMessage(target.id, text, !isRoom);
  };

  let lastDateLabel = null;

  return (
    <div className="chatroom-shell">
      <header className="chatroom-header">
        <button
          type="button"
          className="chatroom-back"
          onClick={() => navigate('/chat')}
          aria-label="Back to Chat Home"
        >
          <ArrowLeft size={20} />
        </button>

        {isRoom ? (
          <div
            className="room-badge"
            style={{ width: 38, height: 38, backgroundColor: room.accent || '#2563EB' }}
          >
            <Hash size={18} />
          </div>
        ) : (
          <Avatar
            name={conversation.participant.name}
            color={conversation.participant.avatarColor}
            size={38}
            online={conversation.participant.online}
          />
        )}

        <div className="chatroom-title-wrap">
          <h2 className="chatroom-title">
            {isRoom ? room.name : conversation.participant.name}
          </h2>
          <p className="chatroom-subtitle">
            {isRoom ? (
              <>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    background: 'var(--color-online)',
                  }}
                />
                <span>{room.onlineCount} online · {room.memberCount} members</span>
              </>
            ) : (
              <span>
                @{conversation.participant.username} ·{' '}
                {conversation.participant.online ? 'Online' : 'Offline'}
              </span>
            )}
          </p>
        </div>

        <div className="chatroom-menu-wrap">
          {isRoom && (
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Online users"
              title="Online users"
            >
              <Users size={17} />
            </button>
          )}

          <button
            type="button"
            className="icon-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Conversation menu"
          >
            <MoreVertical size={17} />
          </button>

          {menuOpen && (
            <div className="chatroom-dropdown">
              {isRoom ? (
                <button
                  type="button"
                  className="chatroom-dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setDrawerOpen(true);
                  }}
                >
                  <Users size={15} />
                  <span>Online users ({onlineMembers.length})</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="chatroom-dropdown-item"
                  onClick={() => {
                    toggleFavourite(conversation.id);
                    setMenuOpen(false);
                  }}
                >
                  <Star
                    size={15}
                    fill={conversation.favourite ? '#F97316' : 'none'}
                    color={conversation.favourite ? '#F97316' : 'currentColor'}
                  />
                  <span>
                    {conversation.favourite ? 'Remove Favourite' : 'Add to Favourites'}
                  </span>
                </button>
              )}
              <button
                type="button"
                className="chatroom-dropdown-item"
                onClick={() => setMenuOpen(false)}
              >
                <span>Close menu</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="chatroom-messages" ref={messagesContainerRef}>
        {connectionStatus === 'reconnecting' && (
          <div className="date-separator" style={{ color: 'var(--color-orange)' }}>
            Reconnecting...
          </div>
        )}

        {pagination?.hasMore && (
          <button
            type="button"
            className="date-separator"
            style={{ cursor: 'pointer' }}
            onClick={() =>
              loadMessages(target.id, !isRoom, (pagination.page || 1) + 1)
            }
          >
            Load older messages
          </button>
        )}

        {historyLoading && !messages.length ? (
          <LoadingState message="Loading messages..." />
        ) : historyError && !messages.length ? (
          <ErrorState
            message={historyError}
            onRetry={() => loadMessages(target.id, !isRoom, 1)}
          />
        ) : !messages.length ? (
          <EmptyState
            title="Start the conversation"
            description={
              isRoom
                ? `Say hello to everyone in ${room.name}.`
                : `Send your first message to @${conversation.participant.username}.`
            }
          />
        ) : (
          messages.map((msg) => {
            const label = getDateLabel(msg.createdAt);
            const showDate = label !== lastDateLabel;
            lastDateLabel = label;

            return (
              <React.Fragment key={msg.id}>
                {showDate && <div className="date-separator">{label}</div>}
                <MessageBubble
                  message={msg}
                  isOwn={msg.senderId === user?.id}
                  showSender={isRoom}
                />
              </React.Fragment>
            );
          })
        )}

        {typingUsername && <TypingIndicator username={typingUsername} />}
      </div>

      {!isRoom && (
        <RequestBar
          status={conversation.status}
          direction={conversation.requestDirection}
          otherUsername={conversation.participant.username}
          onAccept={() => respondToRequest(conversation.id, 'accept')}
          onReject={() => {
            respondToRequest(conversation.id, 'reject');
            navigate('/chat');
          }}
        />
      )}

      <MessageInput
        onSend={handleSend}
        onTyping={(isTyping) => emitTyping(targetId, !isRoom, isTyping)}
        disabled={inputDisabled}
        placeholder={
          inputDisabled
            ? 'Accept or wait for request response to send messages'
            : 'Type a message...'
        }
      />

      {isRoom && (
        <OnlineUsersList
          open={drawerOpen}
          users={onlineMembers}
          onClose={() => setDrawerOpen(false)}
          onSelectUser={async (u) => {
            const conv = await startOrOpenPrivateChat(u);
            setDrawerOpen(false);
            if (conv) navigate(`/dm/${conv.id}`);
          }}
        />
      )}
    </div>
  );
}
