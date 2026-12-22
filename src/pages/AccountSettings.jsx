import { useEffect, useState } from 'react';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiLock,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRotateCcw,
  FiSave,
  FiShield,
} from 'react-icons/fi';
import FormField from '../components/FormField';
import ConfirmModal from '../components/ConfirmModal';
import { isValidEmail, isValidIndianMobile, validateRequiredText } from '../utils/validation';
import { getDefaultShopProfile } from '../utils/storage';

export default function AccountSettings({
  activeTab = 'shop',
  user,
  shopProfile,
  onSaveShopProfile,
  preferences,
  onSavePreferences,
  onChangePassword,
  onResetPassword,
  onBackToProfile,
  onLogout,
  showToast,
}) {
  // Shop Details
  const [editingShop, setEditingShop] = useState(false);
  const [shopForm, setShopForm] = useState(() => ({ ...shopProfile }));
  const [shopErrors, setShopErrors] = useState({});
  const [shopStatus, setShopStatus] = useState('');
  const [shopSaving, setShopSaving] = useState(false);
  const [resetShopOpen, setResetShopOpen] = useState(false);

  // Account Preferences
  const [prefsForm, setPrefsForm] = useState(() => ({ ...preferences }));
  const [prefsStatus, setPrefsStatus] = useState('');
  const [prefsError, setPrefsError] = useState('');
  const [prefsSaving, setPrefsSaving] = useState(false);

  // Login & Security
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [securityErrors, setSecurityErrors] = useState({});
  const [securityError, setSecurityError] = useState('');
  const [securityStatus, setSecurityStatus] = useState('');
  const [securitySaving, setSecuritySaving] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');

  useEffect(() => {
    setShopForm({ ...shopProfile });
  }, [shopProfile]);

  useEffect(() => {
    setPrefsForm({ ...preferences });
  }, [preferences]);

  const isShopDirty =
    shopForm.name !== shopProfile.name ||
    shopForm.tagline !== shopProfile.tagline ||
    shopForm.address !== shopProfile.address ||
    shopForm.phone !== shopProfile.phone ||
    shopForm.email !== shopProfile.email;

  const isPrefsDirty =
    prefsForm.defaultIncomeType !== preferences.defaultIncomeType ||
    prefsForm.defaultExpenseType !== preferences.defaultExpenseType ||
    Boolean(prefsForm.compactTables) !== Boolean(preferences.compactTables);

  const isPasswordDirty = Boolean(currentPassword || newPassword || confirmPassword);

  const handleStartEditShop = () => {
    setShopForm({ ...shopProfile });
    setShopErrors({});
    setShopStatus('');
    setEditingShop(true);
  };

  const handleCancelShop = () => {
    setShopForm({ ...shopProfile });
    setShopErrors({});
    setShopStatus('');
    setEditingShop(false);
  };

  const handleSaveShop = (event) => {
    event.preventDefault();
    const nextErrors = {
      name: validateRequiredText(shopForm.name, 'Shop Name'),
      address: validateRequiredText(shopForm.address, 'Shop Address'),
      phone: !shopForm.phone.trim()
        ? 'Contact Number is required.'
        : !isValidIndianMobile(shopForm.phone)
          ? 'Enter a valid 10-digit Indian mobile number.'
          : '',
      email: !shopForm.email.trim()
        ? 'Shop Email is required.'
        : !isValidEmail(shopForm.email)
          ? 'Enter a valid email address.'
          : '',
    };

    setShopErrors(nextErrors);
    setShopStatus('');
    if (Object.values(nextErrors).some(Boolean)) return;

    setShopSaving(true);
    try {
      const cleanedProfile = {
        name: shopForm.name.trim(),
        tagline: shopForm.tagline.trim(),
        address: shopForm.address.trim(),
        phone: shopForm.phone.trim(),
        email: shopForm.email.trim(),
      };
      const saved = onSaveShopProfile(cleanedProfile);
      if (!saved) {
        setShopErrors({
          form: 'Unable to save shop details in this browser. Check storage permissions.',
        });
        return;
      }
      setEditingShop(false);
      setShopStatus('Shop details saved and updated across the website and bills.');
      showToast('Shop details saved.');
    } finally {
      setShopSaving(false);
    }
  };

  const handleConfirmResetShop = () => {
    const defaults = getDefaultShopProfile();
    const saved = onSaveShopProfile(defaults);
    setResetShopOpen(false);
    if (!saved) {
      setShopErrors({
        form: 'Unable to reset shop details in this browser. Check storage permissions.',
      });
      return;
    }
    setShopForm(defaults);
    setShopErrors({});
    setEditingShop(false);
    setShopStatus('Shop details restored to the default NS MEMORY MAKER information.');
    showToast('Default shop details restored.');
  };

  const handleCancelPrefs = () => {
    setPrefsForm({ ...preferences });
    setPrefsError('');
    setPrefsStatus('');
  };

  const handleSavePrefs = (event) => {
    event.preventDefault();
    setPrefsSaving(true);
    setPrefsError('');
    setPrefsStatus('');
    try {
      const saved = onSavePreferences(prefsForm);
      if (!saved) {
        setPrefsError('Unable to save preferences in this browser. Check storage permissions.');
        return;
      }
      setPrefsStatus('Preferences saved and applied.');
      showToast('Account preferences saved.');
    } finally {
      setPrefsSaving(false);
    }
  };

  const handleCancelPassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setSecurityErrors({});
    setSecurityError('');
    setSecurityStatus('');
    setShowPasswordForm(false);
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!currentPassword) {
      nextErrors.currentPassword = 'Enter your current password.';
    }
    if (!newPassword) {
      nextErrors.newPassword = 'Enter a new password.';
    } else if (newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters long.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Confirm your new password.';
    } else if (newPassword && confirmPassword !== newPassword) {
      nextErrors.confirmPassword = 'New passwords do not match.';
    }
    if (currentPassword && newPassword && currentPassword === newPassword) {
      nextErrors.newPassword = 'New password must be different from your current password.';
    }

    setSecurityErrors(nextErrors);
    setSecurityError('');
    setSecurityStatus('');
    if (Object.keys(nextErrors).length > 0) return;

    setSecuritySaving(true);
    try {
      const result = await onChangePassword(currentPassword, newPassword);
      if (!result.success) {
        setSecurityError(result.error || 'Unable to change your password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowPasswordForm(false);
      setSecurityStatus('Password updated successfully.');
      showToast('Password updated successfully.');
    } finally {
      setSecuritySaving(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) {
      setResetError('No email address is linked to this account.');
      return;
    }
    setResetSending(true);
    setResetError('');
    setResetMessage('');
    try {
      const result = await onResetPassword(user.email);
      if (!result.success) {
        setResetError(result.error || 'Unable to send password reset email.');
        return;
      }
      setResetMessage(result.message);
      showToast('Password reset email requested.');
    } finally {
      setResetSending(false);
    }
  };

  return (
    <div className="page-stack settings-single">
      <div>
        <button
          type="button"
          className="btn btn--ghost btn--sm settings-back-link"
          onClick={onBackToProfile}
        >
          <FiArrowLeft aria-hidden="true" />
          <span>Back to My Profile</span>
        </button>
      </div>

      {/* Shop Details */}
      {activeTab === 'shop' && (
      <section className="card" aria-labelledby="settings-shop-title">
        <div className="card__header">
          <div>
            <h2 id="settings-shop-title" className="card__title">
              Shop Details
            </h2>
            <p className="card__subtitle">
              Displayed in the website footer, printed bills, and WhatsApp bill summaries.
            </p>
          </div>
          {!editingShop && (
            <button
              type="button"
              className="btn btn--outline btn--sm"
              onClick={handleStartEditShop}
            >
              <FiEdit2 aria-hidden="true" />
              <span>Edit Shop Details</span>
            </button>
          )}
        </div>

        {!editingShop ? (
          <>
            <div className="settings-shop-summary">
              <div className="settings-shop-row">
                <span className="detail-item__label">Shop Name</span>
                <span className="settings-shop-name">{shopProfile.name}</span>
              </div>
              <div className="settings-shop-row">
                <span className="detail-item__label">Shop Address</span>
                <span className="settings-shop-value">
                  <FiMapPin aria-hidden="true" />
                  <span>{shopProfile.address}</span>
                </span>
              </div>
              <div className="settings-shop-row">
                <span className="detail-item__label">Shop Phone</span>
                <a
                  href={`tel:${shopProfile.phone}`}
                  className="settings-shop-value settings-shop-value--link"
                >
                  <FiPhone aria-hidden="true" />
                  <span>{shopProfile.phone}</span>
                </a>
              </div>
              <div className="settings-shop-row">
                <span className="detail-item__label">Shop Email</span>
                <a
                  href={`mailto:${shopProfile.email}`}
                  className="settings-shop-value settings-shop-value--link"
                >
                  <FiMail aria-hidden="true" />
                  <span>{shopProfile.email}</span>
                </a>
              </div>
            </div>

            {shopStatus && (
              <p className="settings-status settings-status--success" role="status">
                <FiCheckCircle aria-hidden="true" />
                <span>{shopStatus}</span>
              </p>
            )}
          </>
        ) : (
          <form className="form-grid" onSubmit={handleSaveShop} noValidate>
            <FormField
              label="Shop Name"
              htmlFor="shop-name"
              required
              error={shopErrors.name}
            >
              <input
                id="shop-name"
                type="text"
                className={`input ${shopErrors.name ? 'input--error' : ''}`}
                value={shopForm.name}
                onChange={(event) => {
                  setShopForm((prev) => ({ ...prev, name: event.target.value }));
                  if (shopErrors.name) setShopErrors((prev) => ({ ...prev, name: '' }));
                }}
                disabled={shopSaving}
              />
            </FormField>

            <FormField
              label="Tagline"
              htmlFor="shop-tagline"
              hint="Shown on printed customer bills."
            >
              <input
                id="shop-tagline"
                type="text"
                className="input"
                value={shopForm.tagline}
                onChange={(event) =>
                  setShopForm((prev) => ({ ...prev, tagline: event.target.value }))
                }
                disabled={shopSaving}
              />
            </FormField>

            <FormField
              label="Shop Address"
              htmlFor="shop-address"
              required
              error={shopErrors.address}
              className="form-grid__full"
            >
              <input
                id="shop-address"
                type="text"
                className={`input ${shopErrors.address ? 'input--error' : ''}`}
                value={shopForm.address}
                onChange={(event) => {
                  setShopForm((prev) => ({ ...prev, address: event.target.value }));
                  if (shopErrors.address) setShopErrors((prev) => ({ ...prev, address: '' }));
                }}
                disabled={shopSaving}
              />
            </FormField>

            <FormField
              label="Shop Phone"
              htmlFor="shop-phone"
              required
              error={shopErrors.phone}
            >
              <input
                id="shop-phone"
                type="tel"
                inputMode="tel"
                className={`input ${shopErrors.phone ? 'input--error' : ''}`}
                value={shopForm.phone}
                onChange={(event) => {
                  setShopForm((prev) => ({ ...prev, phone: event.target.value }));
                  if (shopErrors.phone) setShopErrors((prev) => ({ ...prev, phone: '' }));
                }}
                disabled={shopSaving}
              />
            </FormField>

            <FormField
              label="Shop Email"
              htmlFor="shop-email"
              required
              error={shopErrors.email}
            >
              <input
                id="shop-email"
                type="email"
                className={`input ${shopErrors.email ? 'input--error' : ''}`}
                value={shopForm.email}
                onChange={(event) => {
                  setShopForm((prev) => ({ ...prev, email: event.target.value }));
                  if (shopErrors.email) setShopErrors((prev) => ({ ...prev, email: '' }));
                }}
                disabled={shopSaving}
              />
            </FormField>

            <p className="info-note form-grid__full">
              Edits to shop details are saved in this browser. Cloud sync is not enabled because Firestore is not configured in this project.
            </p>

            {shopErrors.form && (
              <p className="settings-status settings-status--error form-grid__full" role="alert">
                {shopErrors.form}
              </p>
            )}

            <div className="form-actions form-actions--spread form-grid__full">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setResetShopOpen(true)}
                disabled={shopSaving}
              >
                <FiRotateCcw aria-hidden="true" />
                <span>Reset Defaults</span>
              </button>
              <div className="form-actions__group">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={handleCancelShop}
                  disabled={shopSaving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn--navy"
                  disabled={shopSaving || !isShopDirty}
                >
                  <FiSave aria-hidden="true" />
                  <span>{shopSaving ? 'Saving...' : 'Save Shop Details'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </section>
      )}

      {/* Account Preferences */}
      {activeTab === 'preferences' && (
      <section className="card" aria-labelledby="settings-prefs-title">
        <div className="card__header">
          <div>
            <h2 id="settings-prefs-title" className="card__title">
              Workflow Preferences
            </h2>
            <p className="card__subtitle">
              Saved locally in this browser for your daily accounting workflow.
            </p>
          </div>
        </div>

        <form className="form-grid" onSubmit={handleSavePrefs} noValidate>
          <FormField
            label="Default Income Form Type"
            htmlFor="pref-income-type"
          >
            <select
              id="pref-income-type"
              className="input"
              value={prefsForm.defaultIncomeType}
              onChange={(event) => {
                setPrefsForm((prev) => ({
                  ...prev,
                  defaultIncomeType: event.target.value,
                }));
                if (prefsStatus) setPrefsStatus('');
              }}
              disabled={prefsSaving}
            >
              <option value="Sale">Sale</option>
              <option value="Other Income">Other Income</option>
            </select>
          </FormField>

          <FormField
            label="Default Expense Form Type"
            htmlFor="pref-expense-type"
          >
            <select
              id="pref-expense-type"
              className="input"
              value={prefsForm.defaultExpenseType}
              onChange={(event) => {
                setPrefsForm((prev) => ({
                  ...prev,
                  defaultExpenseType: event.target.value,
                }));
                if (prefsStatus) setPrefsStatus('');
              }}
              disabled={prefsSaving}
            >
              <option value="Purchase">Purchase</option>
              <option value="Other Expense">Other Expense</option>
            </select>
          </FormField>

          <div className="form-field form-grid__full">
            <label className="checkbox-label" htmlFor="pref-compact-tables">
              <input
                id="pref-compact-tables"
                type="checkbox"
                checked={Boolean(prefsForm.compactTables)}
                onChange={(event) => {
                  setPrefsForm((prev) => ({
                    ...prev,
                    compactTables: event.target.checked,
                  }));
                  if (prefsStatus) setPrefsStatus('');
                }}
                disabled={prefsSaving}
              />
              <span>Use compact table rows to view more records at once</span>
            </label>
          </div>

          {prefsError && (
            <p className="settings-status settings-status--error form-grid__full" role="alert">
              {prefsError}
            </p>
          )}

          {prefsStatus && (
            <p className="settings-status settings-status--success form-grid__full" role="status">
              <FiCheckCircle aria-hidden="true" />
              <span>{prefsStatus}</span>
            </p>
          )}

          <div className="form-actions form-grid__full">
            <button
              type="button"
              className="btn btn--outline"
              onClick={handleCancelPrefs}
              disabled={prefsSaving || !isPrefsDirty}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--navy"
              disabled={prefsSaving || !isPrefsDirty}
            >
              <FiSave aria-hidden="true" />
              <span>{prefsSaving ? 'Saving...' : 'Save Preferences'}</span>
            </button>
          </div>
        </form>
      </section>
      )}

      {/* Account & Security */}
      {activeTab === 'security' && (
      <section className="card" aria-labelledby="settings-security-title">
        <div className="card__header">
          <div>
            <h2 id="settings-security-title" className="card__title">
              Account &amp; Security
            </h2>
            <p className="card__subtitle">
              Signed in via Firebase Authentication as {user?.email || '—'}.
            </p>
          </div>
          <span className={`badge ${user?.emailVerified ? 'badge--teal' : 'badge--amber'}`}>
            {user?.emailVerified ? 'Email Verified' : 'Not Verified'}
          </span>
        </div>

        <div className="security-actions">
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => {
              setSecurityStatus('');
              setSecurityError('');
              setShowPasswordForm((open) => !open);
            }}
          >
            <FiShield aria-hidden="true" />
            <span>{showPasswordForm ? 'Hide Password Form' : 'Change Password'}</span>
          </button>
          <button
            type="button"
            className="btn btn--outline"
            onClick={handleSendResetEmail}
            disabled={resetSending}
          >
            <FiMail aria-hidden="true" />
            <span>{resetSending ? 'Sending...' : 'Send Password Reset Email'}</span>
          </button>
          <button
            type="button"
            className="btn btn--danger"
            onClick={onLogout}
          >
            <FiLogOut aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>

        {resetMessage && (
          <p className="settings-status settings-status--success" role="status">
            <FiCheckCircle aria-hidden="true" />
            <span>{resetMessage}</span>
          </p>
        )}
        {resetError && (
          <p className="settings-status settings-status--error" role="alert">
            {resetError}
          </p>
        )}
        {securityStatus && !showPasswordForm && (
          <p className="settings-status settings-status--success" role="status">
            <FiCheckCircle aria-hidden="true" />
            <span>{securityStatus}</span>
          </p>
        )}

        {showPasswordForm && (
          <form
            className="form-grid settings-password-form"
            onSubmit={handlePasswordChange}
            noValidate
          >
            <FormField
              label="Current Password"
              htmlFor="sec-current-password"
              required
              error={securityErrors.currentPassword}
              className="form-grid__full"
            >
              <div className="login-input-wrap">
                <FiLock aria-hidden="true" />
                <input
                  id="sec-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  className={`input login-input ${securityErrors.currentPassword ? 'input--error' : ''}`}
                  value={currentPassword}
                  onChange={(event) => {
                    setCurrentPassword(event.target.value);
                    if (securityErrors.currentPassword) {
                      setSecurityErrors((prev) => ({ ...prev, currentPassword: '' }));
                    }
                  }}
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  disabled={securitySaving}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowCurrent((visible) => !visible)}
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  disabled={securitySaving}
                >
                  {showCurrent ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </FormField>

            <FormField
              label="New Password"
              htmlFor="sec-new-password"
              required
              error={securityErrors.newPassword}
            >
              <div className="login-input-wrap">
                <FiLock aria-hidden="true" />
                <input
                  id="sec-new-password"
                  type={showNew ? 'text' : 'password'}
                  className={`input login-input ${securityErrors.newPassword ? 'input--error' : ''}`}
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    if (securityErrors.newPassword) {
                      setSecurityErrors((prev) => ({ ...prev, newPassword: '' }));
                    }
                  }}
                  placeholder="Min. 6 characters"
                  autoComplete="new-password"
                  disabled={securitySaving}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowNew((visible) => !visible)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  disabled={securitySaving}
                >
                  {showNew ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </FormField>

            <FormField
              label="Confirm New Password"
              htmlFor="sec-confirm-password"
              required
              error={securityErrors.confirmPassword}
            >
              <div className="login-input-wrap">
                <FiLock aria-hidden="true" />
                <input
                  id="sec-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  className={`input login-input ${securityErrors.confirmPassword ? 'input--error' : ''}`}
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    if (securityErrors.confirmPassword) {
                      setSecurityErrors((prev) => ({ ...prev, confirmPassword: '' }));
                    }
                  }}
                  placeholder="Re-enter new password"
                  autoComplete="new-password"
                  disabled={securitySaving}
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowConfirm((visible) => !visible)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  disabled={securitySaving}
                >
                  {showConfirm ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </FormField>

            {securityError && (
              <p className="settings-status settings-status--error form-grid__full" role="alert">
                {securityError}
              </p>
            )}

            <div className="form-actions form-grid__full">
              <button
                type="button"
                className="btn btn--outline"
                onClick={handleCancelPassword}
                disabled={securitySaving}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn--navy"
                disabled={securitySaving || !isPasswordDirty}
              >
                <FiShield aria-hidden="true" />
                <span>{securitySaving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        )}
      </section>
      )}

      <ConfirmModal
        isOpen={resetShopOpen}
        title="Reset Shop Details"
        message="Restore the default NS MEMORY MAKER shop name, address, phone number, and email address?"
        confirmLabel="Reset Defaults"
        onConfirm={handleConfirmResetShop}
        onCancel={() => setResetShopOpen(false)}
      />
    </div>
  );
}
