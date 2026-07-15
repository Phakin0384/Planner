/**
 * Forgot Password Page — Request Reset Link
 * Sends a Supabase password recovery email
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AtIcon } from '../components/icons';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  function validateEmail(v) {
    return !v.trim()
      ? 'Email is required'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? 'Invalid email address'
        : '';
  }

  function handleBlur() {
    setTouched(true);
    setError(validateEmail(email));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const msg = validateEmail(email);
    setError(msg);
    setTouched(true);
    if (msg) return;

    setSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) throw error;

      setSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send reset link. Please try again.');
      setTouched(true);
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="page active page-enter" id="page-forgot-password">
        <div className="auth-header">
          <h1 className="heading-page heading-underline">Check Your Email</h1>
        </div>
        <p className="text-subtitle" style={{ marginBottom: 'var(--space-lg)' }}>
          We&apos;ve sent a password reset link to <strong>{email.trim()}</strong>. Follow
          the link to set a new password.
        </p>
        <div className="auth-footer">
          <p className="auth-footer-text">
            <a
              className="text-link"
              id="link-to-login"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate('/login');
              }}
            >
              Back to Login
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="page active page-enter" id="page-forgot-password">
      {/* Header */}
      <div className="auth-header">
        <h1 className="heading-page heading-underline">Forgot Password</h1>
      </div>

      <p className="text-subtitle" style={{ marginBottom: 'var(--space-md)' }}>
        Enter your email and we&apos;ll send you a link to reset your password.
      </p>

      {/* Form */}
      <form
        className="auth-form stagger-children"
        id="forgot-password-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {/* Email */}
        <div className="input-group has-icon">
          <AtIcon />
          <input
            type="email"
            className={`input-field${error && touched ? ' error' : ''}`}
            id="forgot-email"
            placeholder="example@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={handleBlur}
          />
          <div
            className={`input-error-text${error && touched ? ' visible' : ''}`}
            id="forgot-email-error"
          >
            {error}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary"
          id="btn-forgot-submit"
          disabled={submitting}
          style={submitting ? { opacity: 0.7 } : undefined}
        >
          {submitting ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      {/* Footer */}
      <div className="auth-footer" style={{ marginTop: 'var(--space-lg)' }}>
        <p className="auth-footer-text">
          Remember your password?{' '}
          <a
            className="text-link"
            id="link-to-login"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              navigate('/login');
            }}
          >
            Login now
          </a>
        </p>
      </div>
    </div>
  );
}
