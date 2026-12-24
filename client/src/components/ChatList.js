import React from 'react';
import ChatListItem from './ChatListItem';
import { EmptyState } from './StateFeedback';

export default function ChatList({ conversations, onSelectChat }) {
  if (!conversations.length) {
    return (
      <EmptyState
        title="No chats match this filter"
        description="Try another filter or start a new conversation with someone online."
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {conversations.map((conv) => (
        <ChatListItem key={conv.id} conversation={conv} onClick={onSelectChat} />
      ))}
    </div>
  );
}
