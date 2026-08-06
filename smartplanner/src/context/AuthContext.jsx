/**
 * AuthContext — Supabase Auth State Provider
 * Provides session, user, and loading state to all components.
 * Also handles Capacitor deep link callbacks for OAuth.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get the initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Deep link listener for Capacitor OAuth callback
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handleAppUrlOpen = async ({ url }) => {
      // Only handle our OAuth callback scheme
      if (!url.startsWith('smartplanner://login-callback')) return;

      console.log('Deep link received:', url);

      // Close the system browser
      try {
        await Browser.close();
      } catch {
        // Browser may already be closed
      }

      // Extract the auth code from the URL
      // Supabase redirects with: smartplanner://login-callback?code=XXXXX
      const urlObj = new URL(url);
      const code = urlObj.searchParams.get('code');

      if (code) {
        try {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) {
            console.error('Failed to exchange code for session:', error.message);
          }
          // Session update is handled by onAuthStateChange above
        } catch (err) {
          console.error('Error exchanging code:', err);
        }
      }
    };

    // Register the deep link listener
    CapApp.addListener('appUrlOpen', handleAppUrlOpen);

    return () => {
      CapApp.removeAllListeners();
    };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
  }

  const value = { session, user, loading, signOut };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access auth state from any component
 * Usage: const { session, user, loading } = useAuth();
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

