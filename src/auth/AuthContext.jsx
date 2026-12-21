import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authenticateDemo,
  AUTH_SESSION_KEY,
  clearDemoSession,
  loadDemoSession,
  saveDemoSession,
} from './demoAuth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadDemoSession());

  useEffect(() => {
    const syncSession = (event) => {
      if (event.key === AUTH_SESSION_KEY) {
        setSession(loadDemoSession());
      }
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, []);

  const login = useCallback((username, password) => {
    const result = authenticateDemo(username, password);
    if (!result.success) return result;

    try {
      saveDemoSession(result.session);
    } catch {
      return {
        success: false,
        error: 'Unable to save the demo session in this browser. Check storage permissions.',
      };
    }

    setSession(result.session);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    try {
      clearDemoSession();
      setSession(null);
      return { success: true };
    } catch {
      setSession(null);
      return {
        success: false,
        error: 'Could not clear the saved demo session from this browser.',
      };
    }
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
}
