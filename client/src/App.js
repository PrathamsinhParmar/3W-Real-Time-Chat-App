import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ChatStateProvider } from './context/ChatStateContext';
import JoinScreen from './pages/JoinScreen';
import ChatHome from './pages/ChatHome';
import ChatRoom from './components/ChatRoom';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function PublicOnlyRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/chat" replace />;
  return children;
}

function AppRoutes() {
  return (
    <div className="app-shell">
      <Routes>
        <Route
          path="/"
          element={
            <PublicOnlyRoute>
              <JoinScreen />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/room/:id"
          element={
            <ProtectedRoute>
              <ChatRoom type="room" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dm/:id"
          element={
            <ProtectedRoute>
              <ChatRoom type="private" />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ChatStateProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ChatStateProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
