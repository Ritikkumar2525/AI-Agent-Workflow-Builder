'use client';

import { useState, useEffect, useCallback } from 'react';
import { nhost, setAccessToken, setRefreshToken, getAccessToken, getRefreshToken } from '@/lib/nhost';

interface User {
  id: string;
  email: string;
  displayName: string;
}

function decodeJwtPayload(token: string): any {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch {
    return null;
  }
}

function userFromToken(token: string): User | null {
  const payload = decodeJwtPayload(token);
  if (!payload) return null;
  return {
    id: payload['x-hasura-user-id'] || payload.sub || '',
    email: payload.email || '',
    displayName: payload.name || payload.email || 'User',
  };
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      const userData = userFromToken(token);
      if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
      }
    }
    setIsLoading(false);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      const response = await nhost.auth.signInEmailPassword({ email, password });
      const session = response.body?.session;

      if (session?.accessToken) {
        setAccessToken(session.accessToken);
        setRefreshToken(session.refreshToken || null);
        
        const userData = userFromToken(session.accessToken);
        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
        }
        return { success: true };
      }
      
      return { success: false, error: 'No session returned. Email verification may be required.' };
    } catch (err: any) {
      const message = err?.body?.message || err?.message || 'Sign in failed';
      return { success: false, error: message };
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, displayName?: string) => {
    try {
      const response = await nhost.auth.signUpEmailPassword({
        email,
        password,
        options: {
          displayName: displayName || email.split('@')[0],
        },
      });

      const session = response.body?.session;

      if (session?.accessToken) {
        setAccessToken(session.accessToken);
        setRefreshToken(session.refreshToken || null);
        
        const userData = userFromToken(session.accessToken);
        if (userData) {
          setUser(userData);
          setIsAuthenticated(true);
        }
        return { success: true, userId: userData?.id };
      }

      return { success: true, userId: null };
    } catch (err: any) {
      const message = err?.body?.message || err?.message || 'Sign up failed';
      return { success: false, error: message };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const refreshToken = getRefreshToken();
      await nhost.auth.signOut({ refreshToken: refreshToken || undefined, all: true });
    } catch {
      // Ignore sign out errors
    }
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  return {
    user,
    isAuthenticated,
    isLoading,
    signIn,
    signUp,
    signOut,
  };
}
