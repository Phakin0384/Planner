/**
 * Reset Password Page — Set New Password
 * Reached via the recovery link sent by ForgotPasswordPage.
 * Supabase's client parses the recovery token from the URL on load and
 * fires a PASSWORD_RECOVERY auth event once the recovery session is ready.
 */
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { LockIcon } from '../components/icons';

export default function ResetPasswordPage() {
  const navigate = useNavigate();

  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);
  const readyRef = useRef(false);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function markReady() {
    readyRef.current = true;
    setReady(true);
  }

  useEffect(() => {
    // Already have a recovery session (e.g. effect re-ran after the event fired)
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) markReady();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') markReady();
    });

    // If neither the session check nor the event fires quickly, the link
    // was likely invalid or expired.
    const timeout = setTimeout(() => {
      if (!readyRef.current) setExpired(true);
    }, 4000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const validators = {
    password: (v) => (!v ? 'Password is required' : v.length < 6 ? 'At least 6 characters' : ''),
    confirm: (v) =>
      !v ? 'Please confirm your password' : v !== password ? 'Passwords do not match' : '',
  };

  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = { password, confirm }[field];
    setErrors((prev) => ({ ...prev, [field]: validators[field](value) }));
  }

  function validateAll() {
    const values = { password, confirm };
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

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateAll()) return;

    setSubmitting(true);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      // Force a fresh login with the new password
      await supabase.auth.signOut();
      alert('Password updated! Please log in with your new password.');
      navigate('/login');
    } catch (err) {
      setErrors((prev) => ({
        ...prev,
        password: err.message || 'Failed to update password. Please try again.',
      }));
      setTouched((prev) => ({ ...prev, password: true }));
    } finally {
      setSubmitting(false);
    }
  }

  if (expired && !ready) {
    return (
      <div className="page active page-enter" id="page-reset-password">
        <div className="auth-header">
          <h1 className="heading-page heading-underline">Link Expired</h1>
        </div>
        <p className="text-subtitle" style={{ marginBottom: 'var(--space-lg)' }}>
          This password reset link is invalid or has expired.
        </p>
        <div className="auth-footer">
          <p className="auth-footer-text">
            <a
              className="text-link"
              id="link-to-forgot-password"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                navigate('/forgot-password');
              }}
            >
              Request a new link
            </a>
          </p>
        </div>
      </div>
    );
  }

  if (!ready) {
    return (
      <div className="page active page-enter" id="page-reset-password">
        <div className="auth-header">
          <h1 className="heading-page heading-underline">Reset Password</h1>
        </div>
        <p className="text-subtitle">Verifying your reset link...</p>
      </div>
    );
  }

  return (
    <div className="page active page-enter" id="page-reset-password">
      {/* Header */}
      <div className="auth-header">
        <h1 className="heading-page heading-underline">Reset Password</h1>
      </div>

      <p className="text-subtitle" style={{ marginBottom: 'var(--space-md)' }}>
        Enter a new password for your account.
      </p>

      {/* Form */}
      <form
        className="auth-form stagger-children"
        id="reset-password-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {/* New Password */}
        <div className="input-group has-icon">
          <LockIcon />
          <input
            type="password"
            className={`input-field${errors.password && touched.password ? ' error' : ''}`}
            id="reset-password"
            placeholder="Enter new password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur('password')}
          />
          <div
            className={`input-error-text${errors.password && touched.password ? ' visible' : ''}`}
            id="reset-password-error"
          >
            {errors.password}
          </div>
        </div>

        {/* Confirm Password */}
        <div className="input-group has-icon">
          <LockIcon />
          <input
            type="password"
            className={`input-field${errors.confirm && touched.confirm ? ' error' : ''}`}
            id="reset-confirm"
            placeholder="Confirm new password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => handleBlur('confirm')}
          />
          <div
            className={`input-error-text${errors.confirm && touched.confirm ? ' visible' : ''}`}
            id="reset-confirm-error"
          >
            {errors.confirm}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary"
          id="btn-reset-submit"
          disabled={submitting}
          style={submitting ? { opacity: 0.7 } : undefined}
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
