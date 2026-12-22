import { useEffect, useState } from 'react';
import { FiArrowRight, FiCheckCircle, FiSave, FiSettings } from 'react-icons/fi';
import FormField from '../components/FormField';
import { validateRequiredText } from '../utils/validation';

function formatTimestamp(rawValue) {
  if (!rawValue) return '—';
  const dateObj = new Date(rawValue);
  if (Number.isNaN(dateObj.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dateObj);
}

export default function Profile({
  user,
  onUpdateProfile,
  onOpenAccountSettings,
  showToast,
}) {
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(user?.displayName || '');
  }, [user?.displayName]);

  const isDirty = displayName.trim() !== (user?.displayName || '');
  const avatarInitial = (user?.displayName || 'U').charAt(0).toUpperCase();

  const handleCancel = () => {
    setDisplayName(user?.displayName || '');
    setError('');
    setStatus('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleaned = displayName.trim();
    const err = validateRequiredText(cleaned, 'Full Name');
    setError(err);
    setStatus('');
    if (err) return;

    setSaving(true);
    try {
      const result = await onUpdateProfile(cleaned);
      if (!result.success) {
        setError(result.error || 'Unable to update your profile.');
        return;
      }
      setStatus('Profile updated and saved to your account.');
      showToast('Profile name updated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="card" aria-labelledby="profile-overview-title">
        <div className="card__header">
          <div className="profile-overview__head">
            <span className="settings-avatar" aria-hidden="true">
              {avatarInitial}
            </span>
            <div>
              <h2 id="profile-overview-title" className="card__title">
                {user?.displayName || 'Shop User'}
              </h2>
              <p className="card__subtitle">{user?.email || 'Signed in'}</p>
            </div>
          </div>

          <button
            type="button"
            className="btn btn--outline"
            onClick={onOpenAccountSettings}
          >
            <FiSettings aria-hidden="true" />
            <span>Account Settings</span>
            <FiArrowRight aria-hidden="true" />
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit} noValidate>
          <FormField
            label="Full Name"
            htmlFor="profile-display-name"
            required
            error={error}
            className="form-grid__full"
          >
            <input
              id="profile-display-name"
              type="text"
              className={`input ${error ? 'input--error' : ''}`}
              value={displayName}
              onChange={(event) => {
                setDisplayName(event.target.value);
                if (error) setError('');
                if (status) setStatus('');
              }}
              placeholder="Enter your full name"
              disabled={saving}
            />
          </FormField>

          <FormField
            label="Email Address"
            htmlFor="profile-email"
            hint="Email address is linked to your Firebase login."
            className="form-grid__full"
          >
            <input
              id="profile-email"
              type="email"
              className="input"
              value={user?.email || ''}
              readOnly
              disabled
            />
          </FormField>

          <div className="settings-meta form-grid__full">
            <div className="detail-item">
              <span className="detail-item__label">Account Created</span>
              <span className="detail-item__value">
                {formatTimestamp(user?.creationTime)}
              </span>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Last Sign In</span>
              <span className="detail-item__value">
                {formatTimestamp(user?.lastSignInTime)}
              </span>
            </div>
            <div className="detail-item detail-item--full">
              <span className="detail-item__label">Account ID</span>
              <span className="detail-item__value settings-uid">{user?.uid || '—'}</span>
            </div>
          </div>

          {status && (
            <p className="settings-status settings-status--success form-grid__full" role="status">
              <FiCheckCircle aria-hidden="true" />
              <span>{status}</span>
            </p>
          )}

          <div className="form-actions form-grid__full">
            <button
              type="button"
              className="btn btn--outline"
              onClick={handleCancel}
              disabled={saving || !isDirty}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--navy"
              disabled={saving || !isDirty}
            >
              <FiSave aria-hidden="true" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
