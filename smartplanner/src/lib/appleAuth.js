/**
 * Apple Sign In Helper for Capacitor
 *
 * Handles the full native Sign in with Apple flow:
 * 1. Generate a random nonce and its SHA-256 hash
 * 2. Request the native Apple ID authorization (hashed nonce goes to Apple)
 * 3. Exchange the returned identity token for a Supabase session
 *    (raw nonce goes to Supabase so it can verify the token's nonce claim)
 *
 * On web (dev mode), falls back to Supabase's redirect-based Apple OAuth,
 * matching the pattern used by signInWithGoogle().
 */
import { Capacitor } from '@capacitor/core';
import { SignInWithApple } from '@capacitor-community/apple-sign-in';
import { supabase } from './supabase';

const APPLE_SERVICES_ID = 'com.smartplanner.app.web';

function generateNonce(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Sign in with Apple.
 *
 * On native (Capacitor): shows the native Apple ID dialog, then exchanges
 * the resulting identity token for a Supabase session via signInWithIdToken.
 *
 * On web (dev mode): falls back to a standard OAuth redirect flow.
 */
export async function signInWithApple() {
  const isNative = Capacitor.isNativePlatform();

  if (isNative) {
    const rawNonce = generateNonce();
    const hashedNonce = await sha256Hex(rawNonce);

    let identityToken;
    try {
      const result = await SignInWithApple.authorize({
        clientId: APPLE_SERVICES_ID,
        redirectURI: 'smartplanner://login-callback',
        scopes: 'email name',
        nonce: hashedNonce,
      });
      identityToken = result.response.identityToken;
    } catch (error) {
      console.error('Apple authorization error:', error);
      throw error;
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: identityToken,
      nonce: rawNonce,
    });

    if (error) {
      console.error('Apple sign-in error:', error.message);
      throw error;
    }
  } else {
    // Web fallback: standard redirect (for dev/testing in browser)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (error) {
      console.error('Apple OAuth error:', error.message);
      throw error;
    }
  }
}
