import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setSessionExpiredHandler, tokenStorage } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionMessage, setSessionMessage] = useState('');

  const clearSession = useCallback((message = '') => {
    tokenStorage.clear();
    setUser(null);
    if (message) setSessionMessage(message);
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      clearSession('Please log in again');
    });
    return () => setSessionExpiredHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let mounted = true;
    async function restore() {
      const hasToken = tokenStorage.getAccess() || tokenStorage.getRefresh();
      if (!hasToken) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const res = await api.me();
        if (mounted) setUser(res.data);
      } catch {
        if (mounted) {
          tokenStorage.clear();
          setUser(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    restore();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setSessionMessage('');
    const res = await api.auth.login({ email, password });
    tokenStorage.setTokens(res.data.accessToken, res.data.refreshToken);
    setUser(res.data.profile);
    return res.data.profile;
  }, []);

  const register = useCallback(async (form) => {
    setSessionMessage('');
    const res = await api.auth.register(form);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefresh();
    try {
      if (refreshToken) {
        await api.auth.logout(refreshToken);
      }
    } catch {
      // Clear local session even when network/server is unreachable (FR-006)
    } finally {
      clearSession('');
    }
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const res = await api.me();
    setUser(res.data);
    return res.data;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ADMIN',
        isStudent: user?.role === 'STUDENT',
        sessionMessage,
        clearSessionMessage: () => setSessionMessage(''),
        login,
        register,
        logout,
        refreshProfile,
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
