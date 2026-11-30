import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth-context.js';
import { AUTH_UNAUTHORIZED_EVENT } from '../services/api.js';
import * as authService from '../services/auth.service.js';

/**
 * Loads the current user from the API (via the httpOnly auth cookie) and
 * exposes login/register/logout helpers to the rest of the app.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    async function restoreSession() {
      try {
        const currentUser = await authService.fetchCurrentUser();
        if (!isCancelled) setUser(currentUser);
      } catch (error) {
        // A 401 simply means "not logged in". Other errors (API offline) are
        // logged so they are easy to spot while developing.
        if (!isCancelled && error.status !== 401) {
          console.warn('[auth] Could not restore session:', error.message);
        }
      } finally {
        if (!isCancelled) setIsInitializing(false);
      }
    }

    restoreSession();

    return () => {
      isCancelled = true;
    };
  }, []);

  // Clear the local user when any protected request returns 401.
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () =>
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const loggedInUser = await authService.loginAccount(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (details) => {
    const newUser = await authService.registerAccount(details);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logoutAccount();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, isInitializing, login, register, logout }),
    [user, isInitializing, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;