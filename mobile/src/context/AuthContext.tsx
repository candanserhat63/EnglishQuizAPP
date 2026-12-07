import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { ApiError, setAuthToken, setUnauthorizedHandler } from '../api/client';
import { authApi } from '../api/services';
import type { AuthResponse, UserProfile } from '../api/types';

const TOKEN_KEY = 'englishquiz.sessionToken';

/** 'offline' = a token is stored but the API could not be reached to verify it. */
export type AuthStatus = 'loading' | 'signedOut' | 'signedIn' | 'offline';

interface AuthContextValue {
  status: AuthStatus;
  user: UserProfile | null;
  signIn: (emailOrUsername: string, password: string) => Promise<void>;
  signUp: (username: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: UserProfile) => void;
  retryBootstrap: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUserState] = useState<UserProfile | null>(null);

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch {
      // ignore
    }
    setUserState(null);
    setStatus('signedOut');
  }, []);

  // Expired / revoked session (401) -> wipe SecureStore and go back to LoginScreen.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearSession();
    });
    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const bootstrap = useCallback(async () => {
    setStatus('loading');
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    if (!token) {
      setStatus('signedOut');
      return;
    }
    setAuthToken(token);
    try {
      const me = await authApi.me();
      setUserState(me);
      setStatus('signedIn');
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await clearSession();
      } else {
        setStatus('offline');
      }
    }
  }, [clearSession]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  const applyAuth = useCallback(async (res: AuthResponse) => {
    await SecureStore.setItemAsync(TOKEN_KEY, res.sessionToken);
    setAuthToken(res.sessionToken);
    setUserState(res.user);
    setStatus('signedIn');
  }, []);

  const signIn = useCallback(
    async (emailOrUsername: string, password: string) => {
      await applyAuth(await authApi.login({ emailOrUsername, password }));
    },
    [applyAuth],
  );

  const signUp = useCallback(
    async (username: string, email: string, password: string) => {
      await applyAuth(await authApi.register({ username, email, password }));
    },
    [applyAuth],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Session is cleared locally even if the server can't be reached.
    }
    await clearSession();
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    try {
      setUserState(await authApi.me());
    } catch {
      // 401 is handled by the interceptor; other errors keep the cached profile.
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      signIn,
      signUp,
      signOut,
      refreshUser,
      setUser: setUserState,
      retryBootstrap: bootstrap,
    }),
    [status, user, signIn, signUp, signOut, refreshUser, bootstrap],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
