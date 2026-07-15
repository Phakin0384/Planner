/**
 * Login Page — Sign In
 * Email and password form with Supabase Auth
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AtIcon, LockIcon, GoogleIcon } from '../components/icons';
import { signInWithGoogle } from '../lib/googleAuth';
// Apple sign-in is implemented in ../lib/appleAuth but hidden from the UI
// until we're ready to pay for an Apple Developer account.

export default function LoginPage() {
  const navigate = useNavigate();

  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Validation error state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Submit state
  const [submitting, setSubmitting] = useState(false);

  /** Validators for each field */
  const validators = {
    email: (v) =>
      !v.trim()
        ? 'Email is required'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
          ? 'Invalid email address'
          : '',
    password: (v) => (!v ? 'Password is required' : ''),
  };

  /** Validate a single field on blur */
  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = { email, password }[field];
    const msg = validators[field](value);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  }

  /** Validate all fields, returns true if all pass */
  function validateAll() {
    const values = { email, password };
    const newErrors = {};
    const newTouched = {};
    let valid = true;

    Object.keys(validators).forEach((field) => {
      newTouched[field] = true;
      const msg = validators[field](values[field]);
      newErrors[field] = msg;
      if (msg) valid = false;
    });

    setErrors(newErrors);
    setTouched(newTouched);
    return valid;
  }

  /** Handle form submission */
  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);

    try {
      // Sign in with Supabase Auth
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      // Get user name from metadata or profile
      const userName = data.user?.user_metadata?.name || 'User';
      alert(`Welcome back, ${userName}! 🎉\n\nThe dashboard is coming in the next step.`);
    } catch (err) {
      // Show error on password field
      setErrors((prev) => ({
        ...prev,
        password: err.message || 'Invalid email or password',
      }));
      setTouched((prev) => ({ ...prev, password: true }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page active page-enter" id="page-login">
      {/* Header */}
      <div className="auth-header">
        <h1 className="heading-page heading-underline">Login</h1>
      </div>

      {/* Form */}
      <form
        className="auth-form stagger-children"
        id="login-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {/* Email */}
        <div className="input-group has-icon">
          <AtIcon />
          <input
            type="email"
            className={`input-field${errors.email && touched.email ? ' error' : ''}`}
            id="login-email"
            placeholder="example@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => handleBlur('email')}
          />
          <div
            className={`input-error-text${errors.email && touched.email ? ' visible' : ''}`}
            id="login-email-error"
          >
            {errors.email}
          </div>
        </div>

        {/* Password */}
        <div className="input-group has-icon">
          <LockIcon />
          <input
            type="password"
            className={`input-field${errors.password && touched.password ? ' error' : ''}`}
            id="login-password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur('password')}
          />
          <div
            className={`input-error-text${errors.password && touched.password ? ' visible' : ''}`}
            id="login-password-error"
          >
            {errors.password}
          </div>
        </div>

        {/* Forgot password link */}
        <div style={{ textAlign: 'right', marginBottom: 'var(--space-sm)' }}>
          <a
            className="text-link"
            href="#"
            style={{ fontSize: '0.82rem' }}
            onClick={(e) => {
              e.preventDefault();
              navigate('/forgot-password');
            }}
          >
            Forgot password?
          </a>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary"
          id="btn-login-submit"
          disabled={submitting}
          style={submitting ? { opacity: 0.7 } : undefined}
        >
          {submitting ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      {/* Social Login */}
      <div className="divider">
        <span>Or continue with</span>
      </div>

      <div className="social-buttons">
        <button
          className="social-btn"
          type="button"
          aria-label="Log in with Google"
          id="social-google-login"
          onClick={() => signInWithGoogle()}
        >
          <GoogleIcon />
        </button>
      </div>

      {/* Footer */}
      <div className="auth-footer" style={{ marginTop: 'var(--space-lg)' }}>
        <p className="auth-footer-text">
          Don&apos;t have an account?{' '}
          <a
            className="text-link"
            id="link-to-register"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate('/register');
            }}
          >
            Register now
          </a>
        </p>
      </div>
    </div>
  );
}
