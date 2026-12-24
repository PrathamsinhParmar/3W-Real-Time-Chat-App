import React from 'react';
import { Star } from 'lucide-react';
import Avatar from './Avatar';
import './ChatListItem.css';

export default function ChatListItem({ conversation, onClick }) {
  const { participant, lastMessage, lastTime, unreadCount, status, requestDirection, favourite } =
    conversation;

  const badgeText =
    status === 'pending'
      ? requestDirection === 'incoming'
        ? 'New Request'
        : 'Pending'
      : null;

  const badgeClass =
    status === 'pending'
      ? requestDirection === 'incoming'
        ? 'new-request'
        : 'pending'
      : '';

  return (
    <button
      type="button"
      className={`chat-item ${unreadCount > 0 ? 'unread' : ''}`}
      onClick={() => onClick(conversation)}
    >
      <Avatar
        name={participant.name}
        color={participant.avatarColor}
        size={44}
        online={participant.online}
      />

      <div className="chat-item-body">
        <div className="chat-item-top">
          <div className="chat-item-identity">
            <span className="chat-item-name">{participant.name}</span>
            <span className="chat-item-handle">@{participant.username}</span>
            {favourite && (
              <Star size={12} fill="#F97316" color="#F97316" aria-label="Favourite" />
            )}
          </div>
          <span className="chat-item-time">{lastTime}</span>
        </div>

        <div className="chat-item-bottom">
          <p className="chat-item-preview">{lastMessage || 'No messages yet'}</p>
          <div className="chat-item-meta">
            {badgeText && <span className={`status-badge ${badgeClass}`}>{badgeText}</span>}
            {unreadCount > 0 && <span className="unread-dot" aria-label="Unread messages" />}
          </div>
        </div>
      </div>
    </button>
  );
}
