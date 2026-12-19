import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { api, setToken } from '../api/client.js';

const STORAGE_KEY = 'sayit.session';

const AuthContext = createContext(null);

function readStoredSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = useState(() => {
    const stored = readStoredSession();
    setToken(stored?.token ?? null);
    return stored;
  });

  const saveSession = useCallback((data) => {
    setToken(data.token);
    const next = { token: data.token, user: data.user };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode: session stays in memory only */
    }
    setSessionState(next);
    return data.user;
  }, []);

  const loginWithPassword = useCallback(
    async (username, password) => {
      const data = await api.post('/api/auth/login', { username, password }, { token: null });
      return saveSession(data);
    },
    [saveSession]
  );

  const loginWithPicturePin = useCallback(
    async (childId, pin) => {
      const data = await api.post('/api/auth/child-login', { childId, pin }, { token: null });
      return saveSession(data);
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    setToken(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setSessionState(null);
  }, []);

  const value = useMemo(
    () => ({
      token: session?.token ?? null,
      user: session?.user ?? null,
      loginWithPassword,
      loginWithPicturePin,
      logout,
    }),
    [session, loginWithPassword, loginWithPicturePin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function homeFor(role) {
  switch (role) {
    case 'child':
      return '/packs';
    case 'teacher':
    case 'admin':
      return '/teacher';
    case 'parent':
      return '/parent';
    default:
      return '/';
  }
}
