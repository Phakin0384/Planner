/**
 * Register Page
 * Account creation form with name, email, password, confirm password
 * Uses Supabase Auth for real user registration
 */

import { supabase } from '../lib/supabase.js';

/** SVG icons used in the form */
const icons = {
  at: `<svg class="input-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="10" cy="10" r="4" />
    <path d="M14 10c0 2.21-.895 4-2 4s-2-1.79-2-4 .895-4 2-4 2 1.79 2 4z" />
    <path d="M14 10v1a3 3 0 0 0 3 3 4 4 0 0 0 0-8h0a8 8 0 1 0-2.35 5.65" />
  </svg>`,
  lock: `<svg class="input-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="4" y="9" width="12" height="8" rx="2" />
    <path d="M7 9V6a3 3 0 0 1 6 0v3" />
  </svg>`,
  google: `<svg viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09a6.96 6.96 0 0 1 0-4.17V7.07H2.18a11.01 11.01 0 0 0 0 9.86l3.66-2.84z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.99 14.97.99 12 .99 7.7.99 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>`,
  apple: `<svg viewBox="0 0 24 24"><path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.52-3.23 0-1.44.65-2.2.46-3.06-.4C3.79 16.17 4.36 9.42 8.9 9.15c1.28.07 2.17.74 2.92.78.94-.19 1.83-.9 2.85-.81 1.2.1 2.1.6 2.7 1.5-2.47 1.49-1.88 4.77.54 5.69-.45 1.15-1.04 2.28-1.86 2.97zM12.03 9.1C11.9 7.13 13.5 5.5 15.35 5.35c.24 2.27-2.04 3.97-3.32 3.75z" fill="#FFFFFF"/></svg>`,
};

export function renderRegister(navigateTo) {
  return `
    <div class="page active page-enter" id="page-register">
      <!-- Header -->
      <div class="auth-header">
        <h1 class="heading-page heading-underline">Register</h1>
      </div>

      <!-- Form -->
      <form class="auth-form stagger-children" id="register-form" novalidate>
        <!-- Name -->
        <div class="input-group">
          <input
            type="text"
            class="input-field"
            id="reg-name"
            placeholder="Enter your name"
            autocomplete="name"
            required
          />
          <div class="input-error-text" id="reg-name-error"></div>
        </div>

        <!-- Email -->
        <div class="input-group has-icon">
          ${icons.at}
          <input
            type="email"
            class="input-field"
            id="reg-email"
            placeholder="example@example.com"
            autocomplete="email"
            required
          />
          <div class="input-error-text" id="reg-email-error"></div>
        </div>

        <!-- Password -->
        <div class="input-group has-icon">
          ${icons.lock}
          <input
            type="password"
            class="input-field"
            id="reg-password"
            placeholder="Enter your password"
            autocomplete="new-password"
            required
          />
          <div class="input-error-text" id="reg-password-error"></div>
        </div>

        <!-- Confirm Password -->
        <div class="input-group has-icon">
          ${icons.lock}
          <input
            type="password"
            class="input-field"
            id="reg-confirm"
            placeholder="Confirm your password"
            autocomplete="new-password"
            required
          />
          <div class="input-error-text" id="reg-confirm-error"></div>
        </div>

        <!-- Submit -->
        <button type="submit" class="btn btn-primary" id="btn-signup">Sign Up</button>
      </form>

      <!-- Social Login -->
      <div class="divider">
        <span>Or continue with</span>
      </div>

      <div class="social-buttons">
        <button class="social-btn" type="button" aria-label="Sign up with Google" id="social-google">
          ${icons.google}
        </button>
        <button class="social-btn" type="button" aria-label="Sign up with Apple" id="social-apple">
          ${icons.apple}
        </button>
      </div>

      <!-- Footer -->
      <div class="auth-footer" style="margin-top: var(--space-lg);">
        <p class="auth-footer-text">
          Already have an account?
          <a class="text-link" id="link-to-login" href="javascript:void(0)">Login now</a>
        </p>
      </div>
    </div>
  `;
}

/**
 * Validate a single field and show/hide error messages
 */
function validateField(inputId, errorId, validatorFn) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (!input || !errorEl) return true;

  const msg = validatorFn(input.value.trim());
  if (msg) {
    input.classList.add('error');
    errorEl.textContent = msg;
    errorEl.classList.add('visible');
    return false;
  } else {
    input.classList.remove('error');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
    return true;
  }
}

export function initRegister(navigateTo) {
  const form = document.getElementById('register-form');
  const linkToLogin = document.getElementById('link-to-login');

  linkToLogin?.addEventListener('click', () => navigateTo('login'));

  // Real-time validation on blur
  const fields = [
    { input: 'reg-name', error: 'reg-name-error', validate: v => !v ? 'Name is required' : '' },
    { input: 'reg-email', error: 'reg-email-error', validate: v => !v ? 'Email is required' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email address' : '' },
    { input: 'reg-password', error: 'reg-password-error', validate: v => !v ? 'Password is required' : v.length < 6 ? 'At least 6 characters' : '' },
  ];

  fields.forEach(({ input, error, validate }) => {
    document.getElementById(input)?.addEventListener('blur', () => {
      validateField(input, error, validate);
    });
  });

  // Confirm password has special cross-field validation
  document.getElementById('reg-confirm')?.addEventListener('blur', () => {
    const pw = document.getElementById('reg-password')?.value || '';
    validateField('reg-confirm', 'reg-confirm-error', v =>
      !v ? 'Please confirm your password' : v !== pw ? 'Passwords do not match' : ''
    );
  });

  // Form submit
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();

    let valid = true;
    fields.forEach(({ input, error, validate }) => {
      if (!validateField(input, error, validate)) valid = false;
    });

    const pw = document.getElementById('reg-password')?.value || '';
    if (!validateField('reg-confirm', 'reg-confirm-error', v =>
      !v ? 'Please confirm your password' : v !== pw ? 'Passwords do not match' : ''
    )) valid = false;

    if (valid) {
      const name = document.getElementById('reg-name').value.trim();
      const email = document.getElementById('reg-email').value.trim();
      const password = document.getElementById('reg-password').value;

      // Show loading state
      const btn = document.getElementById('btn-signup');
      const originalText = btn.textContent;
      btn.textContent = 'Creating account...';
      btn.disabled = true;
      btn.style.opacity = '0.7';

      try {
        // Sign up with Supabase Auth
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { name }, // Store name in user metadata as backup
          },
        });

        if (error) throw error;

        // Insert into Account table with display name
        if (data.user) {
          const { error: profileError } = await supabase
            .from('Account')
            .insert({ id: data.user.id, user_name: name });

          if (profileError) {
            console.warn('Account insert failed:', profileError.message);
          }
        }

        // Success — navigate to login
        navigateTo('login');
      } catch (err) {
        // Show error on email field (most common: already registered)
        const errorEl = document.getElementById('reg-email-error');
        if (errorEl) {
          document.getElementById('reg-email')?.classList.add('error');
          errorEl.textContent = err.message || 'Registration failed. Please try again.';
          errorEl.classList.add('visible');
        }
      } finally {
        // Reset button
        btn.textContent = originalText;
        btn.disabled = false;
        btn.style.opacity = '1';
      }
    }
  });
}

