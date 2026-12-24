import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

const USER_STORAGE_KEY = '3w_chat_user';
const LAST_USERNAME_KEY = '3w_chat_last_username';

export function validateUsername(username) {
  const trimmed = username.trim();
  if (trimmed.length < 3 || trimmed.length > 20) {
    return 'Username must be between 3 and 20 characters.';
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    return 'Username can only use letters, numbers, "_", ".", and "-".';
  }
  return '';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [lastUsername, setLastUsername] = useState(
    () => localStorage.getItem(LAST_USERNAME_KEY) || ''
  );

  const persistSession = (userObj, token) => {
    const sessionUser = { ...userObj, token };
    setUser(sessionUser);
    setLastUsername(sessionUser.username);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(sessionUser));
    localStorage.setItem(LAST_USERNAME_KEY, sessionUser.username);
    return sessionUser;
  };

  useEffect(() => {
    if (!user?.token) return;
    apiRequest('/auth/me', { token: user.token })
      .then(({ user: freshUser }) => {
        setUser((prev) => (prev ? { ...freshUser, token: prev.token } : null));
      })
      .catch(() => {
        setUser(null);
        localStorage.removeItem(USER_STORAGE_KEY);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const continueAsGuest = async (usernameInput) => {
    const error = validateUsername(usernameInput);
    if (error) throw new Error(error);

    const data = await apiRequest('/auth/guest', {
      method: 'POST',
      body: { username: usernameInput.trim() },
    });
    return persistSession(data.user, data.token);
  };

  const register = async ({ displayName, username: usernameInput, email, password }) => {
    const error = validateUsername(usernameInput);
    if (error) throw new Error(error);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }

    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        displayName: displayName.trim(),
        username: usernameInput.trim(),
        email: trimmedEmail,
        password,
      },
    });
    return persistSession(data.user, data.token);
  };

  const login = async ({ identifier, password }) => {
    if (!identifier.trim() || !password) {
      throw new Error('Please enter your username or email and password.');
    }

    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: {
        identifier: identifier.trim(),
        password,
      },
    });
    return persistSession(data.user, data.token);
  };

  const logout = () => {
    disconnectSocket();
    setUser(null);
    localStorage.removeItem(USER_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        lastUsername,
        continueAsGuest,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
