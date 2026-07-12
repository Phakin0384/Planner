/**
 * Register Page — Account Creation
 * Form with name, email, password, confirm password
 * Uses Supabase Auth for real user registration
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { AtIcon, LockIcon, GoogleIcon, AppleIcon } from '../components/icons';
import { signInWithGoogle } from '../lib/googleAuth';

export default function RegisterPage() {
  const navigate = useNavigate();

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  // Validation error state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Submit state
  const [submitting, setSubmitting] = useState(false);

  /** Validators for each field */
  const validators = {
    name: (v) => (!v.trim() ? 'Name is required' : ''),
    email: (v) =>
      !v.trim()
        ? 'Email is required'
        : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
          ? 'Invalid email address'
          : '',
    password: (v) =>
      !v ? 'Password is required' : v.length < 6 ? 'At least 6 characters' : '',
    confirm: (v) =>
      !v
        ? 'Please confirm your password'
        : v !== password
          ? 'Passwords do not match'
          : '',
  };

  /** Validate a single field on blur */
  function handleBlur(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const value = { name, email, password, confirm }[field];
    const msg = validators[field](value);
    setErrors((prev) => ({ ...prev, [field]: msg }));
  }

  /** Validate all fields, returns true if all pass */
  function validateAll() {
    const values = { name, email, password, confirm };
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
      // Sign up with Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { name: name.trim() },
        },
      });

      if (error) throw error;

      // Insert into Account table with display name
      if (data.user) {
        const { error: profileError } = await supabase
          .from('Account')
          .insert({ id: data.user.id, user_name: name.trim() });

        if (profileError) {
          console.warn('Account insert failed:', profileError.message);
        }
      }

      // Success — navigate to login
      navigate('/login');
    } catch (err) {
      // Show error on email field (most common: already registered)
      setErrors((prev) => ({
        ...prev,
        email: err.message || 'Registration failed. Please try again.',
      }));
      setTouched((prev) => ({ ...prev, email: true }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page active page-enter" id="page-register">
      {/* Header */}
      <div className="auth-header">
        <h1 className="heading-page heading-underline">Register</h1>
      </div>

      {/* Form */}
      <form
        className="auth-form stagger-children"
        id="register-form"
        noValidate
        onSubmit={handleSubmit}
      >
        {/* Name */}
        <div className="input-group">
          <input
            type="text"
            className={`input-field${errors.name && touched.name ? ' error' : ''}`}
            id="reg-name"
            placeholder="Enter your name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => handleBlur('name')}
          />
          <div
            className={`input-error-text${errors.name && touched.name ? ' visible' : ''}`}
            id="reg-name-error"
          >
            {errors.name}
          </div>
        </div>

        {/* Email */}
        <div className="input-group has-icon">
          <AtIcon />
          <input
            type="email"
            className={`input-field${errors.email && touched.email ? ' error' : ''}`}
            id="reg-email"
            placeholder="example@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => handleBlur('email')}
          />
          <div
            className={`input-error-text${errors.email && touched.email ? ' visible' : ''}`}
            id="reg-email-error"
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
            id="reg-password"
            placeholder="Enter your password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => handleBlur('password')}
          />
          <div
            className={`input-error-text${errors.password && touched.password ? ' visible' : ''}`}
            id="reg-password-error"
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
            id="reg-confirm"
            placeholder="Confirm your password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => handleBlur('confirm')}
          />
          <div
            className={`input-error-text${errors.confirm && touched.confirm ? ' visible' : ''}`}
            id="reg-confirm-error"
          >
            {errors.confirm}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn btn-primary"
          id="btn-signup"
          disabled={submitting}
          style={submitting ? { opacity: 0.7 } : undefined}
        >
          {submitting ? 'Creating account...' : 'Sign Up'}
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
          aria-label="Sign up with Google"
          id="social-google"
          onClick={() => signInWithGoogle()}
        >
          <GoogleIcon />
        </button>
        <button
          className="social-btn"
          type="button"
          aria-label="Sign up with Apple"
          id="social-apple"
        >
          <AppleIcon />
        </button>
      </div>

      {/* Footer */}
      <div className="auth-footer" style={{ marginTop: 'var(--space-lg)' }}>
        <p className="auth-footer-text">
          Already have an account?{' '}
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
