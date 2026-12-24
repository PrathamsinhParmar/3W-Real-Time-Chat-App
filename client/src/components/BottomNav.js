import React from 'react';
import {
  Hash,
  Home,
  MessageSquare,
  Plus,
  Radio,
  User,
} from 'lucide-react';
import './BottomNav.css';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'rooms', label: 'Rooms', icon: Hash },
  { id: 'online', label: 'Online', icon: Radio },
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'chat', label: 'Chat', icon: MessageSquare },
];

export default function BottomNav({ activeNav, onSelectNav, onNewChat }) {
  return (
    <div className="bottom-nav-wrap">
      <button
        type="button"
        className="fab-new-chat"
        onClick={onNewChat}
        aria-label="New chat"
        title="New chat"
      >
        <Plus size={24} />
      </button>

      <nav className="bottom-nav" aria-label="Bottom navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`bottom-nav-item ${activeNav === id ? 'active' : ''}`}
            onClick={() => onSelectNav(id)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
