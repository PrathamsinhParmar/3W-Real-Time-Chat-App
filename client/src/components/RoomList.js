import React from 'react';
import { Hash, Plus, Users } from 'lucide-react';
import { EmptyState } from './StateFeedback';
import './RoomList.css';

export default function RoomList({ rooms, onOpenRoom, onJoinRoom, onOpenCreate }) {
  return (
    <div>
      <div className="room-list-header">
        <span className="room-list-count">{rooms.length} public rooms</span>
        <button type="button" className="create-room-btn" onClick={onOpenCreate}>
          <Plus size={15} />
          <span>Create Room</span>
        </button>
      </div>

      {!rooms.length ? (
        <EmptyState
          title="No rooms found"
          description="Create a new room to start a group conversation."
        />
      ) : (
        <div className="room-cards">
          {rooms.map((room) => (
            <div key={room.id} className="room-card">
              <div className="room-badge" style={{ backgroundColor: room.accent || '#2563EB' }}>
                <Hash size={20} />
              </div>

              <div className="room-info">
                <h3 className="room-name">{room.name}</h3>
                <p className="room-desc">{room.description}</p>
                <div className="room-counts">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Users size={12} /> {room.memberCount} members
                  </span>
                  <span className="room-online-pill">
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: 'var(--color-online)',
                      }}
                    />
                    {room.onlineCount} online
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={`room-action-btn ${room.joined ? 'joined' : ''}`}
                onClick={() => (room.joined ? onOpenRoom(room) : onJoinRoom(room))}
              >
                {room.joined ? 'Open' : 'Join'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
