import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  AtSign,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import { useAuth, validateUsername } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import './JoinScreen.css';

const MODES = [
  { id: 'guest', label: 'Guest' },
  { id: 'login', label: 'Login' },
  { id: 'register', label: 'Register' },
];

export default function JoinScreen() {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { lastUsername, continueAsGuest, login, register } = useAuth();

  const [mode, setMode] = useState('guest');
  const [username, setUsername] = useState(lastUsername || '');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [identifier, setIdentifier] = useState(lastUsername || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'guest') {
        const validationError = validateUsername(username);
        if (validationError) {
          throw new Error(validationError);
        }
        await continueAsGuest(username);
      } else if (mode === 'login') {
        await login({ identifier, password });
      } else {
        await register({ displayName, username, email, password });
      }
      navigate('/chat', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="join-page">
      <header className="join-topbar">
        <div className="brand-pill">
          <img
            src="/Taskplanet.png"
            alt="TaskPlanet"
            className="brand-logo"
          />
          <span>3W Chat App</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </header>

      <section className="join-hero">
        <h1 className="join-title">Join the conversation</h1>
        <p className="join-subtitle">
          Jump in instantly as a guest, or sign in to keep your rooms and chats synced.
        </p>
      </section>

      <main className="auth-card">
        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          {MODES.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={`auth-tab ${mode === tab.id ? 'active' : ''}`}
              onClick={() => switchMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="auth-error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{error}</span>
            </div>
          )}

          {mode === 'guest' && (
            <div className="field-group">
              <label className="field-label" htmlFor="guest-username">
                <span>Username</span>
                <span className="field-hint">3–20 characters</span>
              </label>
              <div className="input-wrap">
                <AtSign size={16} className="input-icon" />
                <input
                  id="guest-username"
                  type="text"
                  className="text-input"
                  placeholder="e.g. alex_dev"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={20}
                  autoComplete="username"
                  autoFocus
                />
              </div>
            </div>
          )}

          {mode === 'login' && (
            <>
              <div className="field-group">
                <label className="field-label" htmlFor="login-identifier">
                  <span>Username or Email</span>
                </label>
                <div className="input-wrap">
                  <User size={16} className="input-icon" />
                  <input
                    id="login-identifier"
                    type="text"
                    className="text-input"
                    placeholder="alex_dev or alex@example.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoComplete="username"
                    autoFocus
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="login-password">
                  <span>Password</span>
                </label>
                <div className="input-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="text-input has-trailing"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-action"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          {mode === 'register' && (
            <>
              <div className="field-group">
                <label className="field-label" htmlFor="reg-display-name">
                  <span>Display Name</span>
                  <span className="field-hint">Optional</span>
                </label>
                <div className="input-wrap">
                  <User size={16} className="input-icon" />
                  <input
                    id="reg-display-name"
                    type="text"
                    className="text-input"
                    placeholder="Alex Rivera"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    autoComplete="name"
                    autoFocus
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-username">
                  <span>Username</span>
                  <span className="field-hint">3–20 characters</span>
                </label>
                <div className="input-wrap">
                  <AtSign size={16} className="input-icon" />
                  <input
                    id="reg-username"
                    type="text"
                    className="text-input"
                    placeholder="alex_dev"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={20}
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-email">
                  <span>Email</span>
                </label>
                <div className="input-wrap">
                  <Mail size={16} className="input-icon" />
                  <input
                    id="reg-email"
                    type="email"
                    className="text-input"
                    placeholder="alex@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label" htmlFor="reg-password">
                  <span>Password</span>
                  <span className="field-hint">Min 6 characters</span>
                </label>
                <div className="input-wrap">
                  <Lock size={16} className="input-icon" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    className="text-input has-trailing"
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-action"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          )}

          <button type="submit" className="primary-btn" disabled={submitting}>
            <span>
              {mode === 'guest' && 'Continue as guest'}
              {mode === 'login' && 'Sign in'}
              {mode === 'register' && 'Create account'}
            </span>
            <ArrowRight size={17} />
          </button>
        </form>
      </main>

      <footer className="join-footer">
        <span className="status-dot-label">
          <span className="status-dot" />
          Real-time rooms &amp; private chats
        </span>
      </footer>
    </div>
  );
}
