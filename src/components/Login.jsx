import { useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiSquare, FiUser } from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';
import { DEMO_CREDENTIALS } from '../auth/demoAuth';

export default function Login({ onLogin, notice }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const cleanedUsername = username.trim();

    if (!cleanedUsername) nextErrors.username = 'Enter your username or email.';
    if (!password) nextErrors.password = 'Enter your password.';

    setErrors(nextErrors);
    setAuthError('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = onLogin(cleanedUsername, password);
    if (!result.success) setAuthError(result.error);
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="login-brand__logo" aria-hidden="true"><FiSquare /></div>
          <div>
            <p className="login-brand__name">{SHOP_CONFIG.name}</p>
            <p className="login-brand__tagline">Daily Accounts</p>
          </div>
        </div>

        <div className="login-card__heading">
          <h1 id="login-title">Welcome back</h1>
          <p>Sign in to manage your frame shop.</p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-field__label" htmlFor="login-username">Username or Email</label>
            <div className="login-input-wrap">
              <FiUser aria-hidden="true" />
              <input
                id="login-username"
                className={`input login-input ${errors.username ? 'input--error' : ''}`}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username or email"
                autoComplete="username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? 'login-username-error' : undefined}
              />
            </div>
            {errors.username && <span id="login-username-error" className="form-field__error">{errors.username}</span>}
          </div>

          <div className="form-field">
            <label className="form-field__label" htmlFor="login-password">Password</label>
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
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>

            {errors.password && <span id="login-password-error" className="form-field__error">{errors.password}</span>}
          </div>

          {authError && <p className="login-error" role="alert">{authError}</p>}
          {notice && <p className="login-error" role="alert">{notice}</p>}

          <button type="submit" className="btn btn--primary login-submit">Login</button>
        </form>
      </section>
    </main>
  );
}
