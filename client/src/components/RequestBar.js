import React from 'react';
import { Check, Clock, X } from 'lucide-react';

export default function RequestBar({
  status,
  direction,
  otherUsername,
  onAccept,
  onReject,
}) {
  if (status !== 'pending') return null;

  if (direction === 'outgoing') {
    return (
      <div
        style={{
          padding: '12px 16px',
          background: 'rgba(249, 115, 22, 0.12)',
          borderTop: '1px solid var(--border-color)',
          color: 'var(--color-orange)',
          fontSize: 13,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <Clock size={16} />
        <span>Waiting for @{otherUsername} to accept or reject</span>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '12px 16px',
        background: 'var(--bg-card)',
        borderTop: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ fontSize: 13, color: 'var(--text-secondary)', textAlign: 'center' }}>
        <strong>@{otherUsername}</strong> wants to message you.
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          type="button"
          onClick={onReject}
          style={{
            flex: 1,
            height: 38,
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-input)',
            color: 'var(--color-danger)',
            fontWeight: 600,
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <X size={15} />
          Reject
        </button>
        <button
          type="button"
          onClick={onAccept}
          style={{
            flex: 1,
            height: 38,
            borderRadius: 'var(--radius-md)',
            border: 'none',
            background: 'var(--color-primary)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: 13,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <Check size={15} />
          Accept
        </button>
      </div>
    </div>
  );
}
