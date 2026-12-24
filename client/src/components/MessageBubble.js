import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import Avatar from './Avatar';
import './MessageBubble.css';

function formatMessageTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageBubble({ message, isOwn, showSender = true }) {
  const isRead = message.status === 'read';

  return (
    <div className={`msg-row ${isOwn ? 'own' : 'other'}`}>
      {!isOwn && showSender ? (
        <div className="msg-group-wrap">
          <Avatar name={message.senderName || message.senderUsername} size={28} />
          <div className="msg-group-content">
            <span className="msg-sender">@{message.senderUsername || message.senderName}</span>
            <div className="msg-bubble">{message.text}</div>
            <div className="msg-meta">
              <span>{formatMessageTime(message.createdAt)}</span>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="msg-bubble">{message.text}</div>

          <div className="msg-meta">
            <span>{formatMessageTime(message.createdAt)}</span>
            {isOwn && (
              isRead ? (
                <CheckCheck size={13} color="var(--color-primary)" aria-label="Read" />
              ) : (
                <Check size={13} aria-label="Sent" />
              )
            )}
          </div>
        </>
      )}
    </div>
  );
}
