import React from 'react';
import { X } from 'lucide-react';
import Avatar from './Avatar';

export default function OnlineUsersList({ open, users = [], onClose, onSelectUser }) {
  if (!open) return null;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 40,
        background: 'rgba(15, 23, 42, 0.45)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '80%',
          maxWidth: 300,
          height: '100%',
          background: 'var(--bg-card)',
          borderLeft: '1px solid var(--border-color)',
          padding: 16,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
        aria-label="Online users in room"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: 10,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <span style={{ fontWeight: 700, fontSize: 15 }}>
            Online Users ({users.length})
          </span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 10 }}>
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => onSelectUser && onSelectUser(u)}
              style={{
                border: '1px solid var(--border-color)',
                background: 'var(--bg-input)',
                borderRadius: 'var(--radius-md)',
                padding: '9px 10px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Avatar name={u.name || u.displayName || u.username} color={u.avatarColor} size={34} online />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {u.name || u.displayName || u.username}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>@{u.username}</div>
              </div>
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
