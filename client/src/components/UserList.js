import React from 'react';
import { Hand, MessageCircle } from 'lucide-react';
import Avatar from './Avatar';
import { EmptyState } from './StateFeedback';
import './UserList.css';

export default function UserList({ users, greetedIds = [], onGreet, onStartChat }) {
  if (!users.length) {
    return (
      <EmptyState
        title="No users found"
        description="Check back soon as more people join today."
      />
    );
  }

  return (
    <div className="user-cards">
      {users.map((u) => {
        const displayName = u.name || u.displayName || u.username;
        const greeted = greetedIds.includes(u.id);
        return (
          <div key={u.id} className="user-row">
            <Avatar name={displayName} color={u.avatarColor} size={42} online={u.online} />

            <div className="user-row-info">
              <div className="user-row-name">{displayName}</div>
              <div className="user-row-handle">
                @{u.username} · {u.online ? 'Online' : 'Offline'}
              </div>
            </div>

            <div className="user-row-actions">
              <button
                type="button"
                className={`greet-btn ${greeted ? 'greeted' : ''}`}
                onClick={() => onGreet(u)}
              >
                <Hand size={14} />
                <span>{greeted ? 'Waved' : 'Wave'}</span>
              </button>

              <button
                type="button"
                className="chat-icon-btn"
                onClick={() => onStartChat(u)}
                aria-label={`Chat with ${u.name}`}
                title={`Chat with ${u.name}`}
              >
                <MessageCircle size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
