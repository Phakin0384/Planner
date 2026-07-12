/**
 * Google OAuth Helper for Capacitor
 *
 * Handles the full Google Sign-In flow:
 * 1. Initiate OAuth via Supabase (with skipBrowserRedirect)
 * 2. Open the auth URL in the system browser
 * 3. Listen for the deep link callback (smartplanner://login-callback)
 * 4. Exchange the auth code for a Supabase session
 */
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { supabase } from './supabase';

/**
 * Sign in with Google via Supabase OAuth.
 *
 * On native (Capacitor): opens the system browser, then the deep link
 * callback is handled by setupDeepLinkListener() in AuthContext.
 *
 * On web (dev mode): falls back to a standard redirect flow.
 */
export async function signInWithGoogle() {
  const isNative = Capacitor.isNativePlatform();

  if (isNative) {
    // Native flow: get the OAuth URL without auto-redirect
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        skipBrowserRedirect: true,
        redirectTo: 'smartplanner://login-callback',
      },
    });

    if (error) {
      console.error('Google OAuth error:', error.message);
      throw error;
    }

    if (data?.url) {
      // Open the system browser for Google sign-in
      await Browser.open({ url: data.url });
    }
  } else {
    // Web fallback: standard redirect (for dev/testing in browser)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      console.error('Google OAuth error:', error.message);
      throw error;
    }
  }
}
