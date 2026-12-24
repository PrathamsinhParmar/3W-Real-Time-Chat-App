import React from 'react';

export default function TypingIndicator({ username }) {
  if (!username) return null;

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        padding: '6px 12px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-full)',
        fontSize: 12,
        color: 'var(--text-secondary)',
        alignSelf: 'flex-start',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <span>{username} is typing...</span>
    </div>
  );
}
