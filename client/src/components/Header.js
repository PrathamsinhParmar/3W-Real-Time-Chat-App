import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import Avatar from './Avatar';
import './Header.css';

export default function Header({ title = 'Chat', user, onAvatarClick }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="app-header">
      <div className="app-header-brand">
        <img src="/Taskplanet.png" alt="TaskPlanet" className="app-header-logo" />
        <h1 className="app-header-title">{title}</h1>
      </div>

      <div className="app-header-actions">
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <button
          type="button"
          className="header-avatar-btn"
          onClick={onAvatarClick}
          aria-label="Open profile"
          title={`@${user?.username || 'profile'}`}
        >
          <Avatar
            name={user?.displayName || user?.username}
            color={user?.avatarColor}
            size={36}
            online
          />
        </button>
      </div>
    </header>
  );
}
