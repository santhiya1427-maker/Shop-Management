import { useEffect, useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';
import { isValidEmail } from '../utils/validation';
import BrandMark from './BrandMark';
import BrandWordmark from './BrandWordmark';
import ShopFooter from './ShopFooter';

export default function Login({
  onLogin,
  onResetPassword,
  onNavigateRegister,
  notice,
  successNotice,
  prefillEmail = '',
}) {
  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState(successNotice || '');
  const [submitting, setSubmitting] = useState(false);
  const [resetMode, setResetMode] = useState(false);

  useEffect(() => {
    if (prefillEmail) setEmail(prefillEmail);
  }, [prefillEmail]);

  useEffect(() => {
    if (successNotice) setFeedbackMessage(successNotice);
  }, [successNotice]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    const cleanedEmail = email.trim();

    if (!cleanedEmail) {
      nextErrors.email = 'Enter your email address.';
    } else if (!isValidEmail(cleanedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!resetMode && !password) {
      nextErrors.password = 'Enter your password.';
    }

    setErrors(nextErrors);
    setAuthError('');
    if (resetMode) setFeedbackMessage('');
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      if (resetMode) {
        const result = await onResetPassword(cleanedEmail);
        if (!result.success) {
          setAuthError(result.error);
          return;
        }
        setFeedbackMessage(result.message);
        return;
      }

      const result = await onLogin(cleanedEmail, password);
      if (!result.success) {
        setFeedbackMessage('');
        setAuthError(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openResetMode = () => {
    setResetMode(true);
    setErrors({});
    setAuthError('');
    setFeedbackMessage('');
  };

  const closeResetMode = () => {
    setResetMode(false);
    setErrors({});
    setAuthError('');
    setFeedbackMessage('');
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <BrandMark size="auth" />
          <div className="login-brand__text">
            <p className="login-brand__name"><BrandWordmark tone="light" /></p>
            <p className="login-brand__tagline">Daily Accounts</p>
          </div>
        </div>

        <div className="login-card__heading">
          <h1 id="login-title">{resetMode ? 'Reset password' : 'Welcome back'}</h1>
          <p>
            {resetMode
              ? 'Enter your email address to receive a password reset link.'
              : `Sign in to manage ${SHOP_CONFIG.name}.`}
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-field__label" htmlFor="login-email">Email Address</label>
            <div className="login-input-wrap">
              <FiMail aria-hidden="true" />
              <input
                id="login-email"
                className={`input login-input login-input--no-toggle ${errors.email ? 'input--error' : ''}`}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email address"
                autoComplete="email"
                disabled={submitting}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
              />
            </div>
            {errors.email && (
              <span id="login-email-error" className="form-field__error" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          {!resetMode && (
            <div className="form-field">
              <div className="login-label-row">
                <label className="form-field__label" htmlFor="login-password">Password</label>
                <button
                  type="button"
                  className="login-link login-link--btn"
                  onClick={openResetMode}
                  disabled={submitting}
                >
                  Forgot Password?
                </button>
              </div>
              <div className="login-input-wrap">
                <FiLock aria-hidden="true" />
                <input
                  id="login-password"
                  className={`input login-input ${errors.password ? 'input--error' : ''}`}
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={submitting}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'login-password-error' : undefined}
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
                <span id="login-password-error" className="form-field__error" role="alert">
                  {errors.password}
                </span>
              )}
            </div>
          )}

          {feedbackMessage && (
            <p className="login-notice login-notice--success" role="status">
              {feedbackMessage}
            </p>
          )}
          {authError && <p className="login-error" role="alert">{authError}</p>}
          {notice && <p className="login-error" role="alert">{notice}</p>}

          <button
            type="submit"
            className="btn btn--primary login-submit"
            disabled={submitting}
          >
            {submitting
              ? resetMode
                ? 'Sending reset link...'
                : 'Signing in...'
              : resetMode
                ? 'Send Reset Link'
                : 'Login'}
          </button>

          {resetMode && (
            <button
              type="button"
              className="btn btn--ghost login-back-btn"
              onClick={closeResetMode}
              disabled={submitting}
            >
              Back to Login
            </button>
          )}
        </form>

        {!resetMode && (
          <p className="login-switch">
            Don&apos;t have an account?{' '}
            <a
              href="/register"
              className="login-link"
              onClick={(event) => {
                event.preventDefault();
                onNavigateRegister();
              }}
            >
              Create New Account
            </a>
          </p>
        )}

        <ShopFooter variant="compact" />
      </section>
    </main>
  );
}
