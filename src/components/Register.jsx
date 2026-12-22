import { useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';
import { isValidEmail } from '../utils/validation';
import BrandMark from './BrandMark';
import BrandWordmark from './BrandWordmark';
import ShopFooter from './ShopFooter';

export default function Register({ onRegister, onNavigateLogin, onRegistered }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const cleanedName = fullName.trim();
    const cleanedEmail = email.trim();

    if (!cleanedName) {
      nextErrors.fullName = 'Enter your full name.';
    }
    if (!cleanedEmail) {
      nextErrors.email = 'Enter your email address.';
    } else if (!isValidEmail(cleanedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Enter a password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters long.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your password.';
    } else if (password && confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    setAuthError('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await onRegister(cleanedName, cleanedEmail, password);
      if (!result.success) {
        setAuthError(result.error);
        return;
      }
      onRegistered?.(cleanedEmail);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="register-title">
        <div className="login-brand">
          <BrandMark size="auth" />
          <div className="login-brand__text">
            <p className="login-brand__name"><BrandWordmark tone="light" /></p>
            <p className="login-brand__tagline">Daily Accounts</p>
          </div>
        </div>

        <div className="login-card__heading">
          <h1 id="register-title">Create Account</h1>
          <p>Register to access your {SHOP_CONFIG.name} account.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-field__label" htmlFor="register-name">Full Name</label>
            <div className="login-input-wrap">
              <FiUser aria-hidden="true" />
              <input
                id="register-name"
                className={`input login-input login-input--no-toggle ${errors.fullName ? 'input--error' : ''}`}
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                disabled={submitting}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? 'register-name-error' : undefined}
              />
            </div>
            {errors.fullName && (
              <span id="register-name-error" className="form-field__error" role="alert">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-email">Email Address</label>
            <div className="login-input-wrap">
              <FiMail aria-hidden="true" />
              <input
                id="register-email"
                className={`input login-input login-input--no-toggle ${errors.email ? 'input--error' : ''}`}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'register-email-error' : undefined}
              />
            </div>
            {errors.email && (
              <span id="register-email-error" className="form-field__error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-password">Password</label>
            <div className="login-input-wrap">
              <FiLock aria-hidden="true" />
              <input
                id="register-password"
                className={`input login-input ${errors.password ? 'input--error' : ''}`}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Min. 6 characters"
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'register-password-error' : undefined}
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                disabled={submitting}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.password && (
              <span id="register-password-error" className="form-field__error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="register-confirm-password">
              Confirm Password
            </label>
            <div className="login-input-wrap">
              <FiLock aria-hidden="true" />
              <input
                id="register-confirm-password"
                className={`input login-input ${errors.confirmPassword ? 'input--error' : ''}`}
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                disabled={submitting}
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword ? 'register-confirm-password-error' : undefined
                }
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowConfirmPassword((visible) => !visible)}
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                disabled={submitting}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span id="register-confirm-password-error" className="form-field__error" role="alert">
                {errors.confirmPassword}
              </span>
            )}
          </div>

          {authError && <p className="login-error" role="alert">{authError}</p>}

          <button
            type="submit"
            className="btn btn--primary login-submit"
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="login-switch">
          Already have an account?{' '}
          <a
            href="/login"
            className="login-link"
            onClick={(event) => {
              event.preventDefault();
              onNavigateLogin();
            }}
          >
            Sign in
          </a>
        </p>

        <ShopFooter variant="compact" />
      </section>
    </main>
  );
}
