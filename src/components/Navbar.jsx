import { useEffect, useRef, useState } from 'react';
import {
  FiChevronDown,
  FiHelpCircle,
  FiLogOut,
  FiMenu,
  FiShield,
  FiShoppingBag,
  FiSliders,
  FiUser,
} from 'react-icons/fi';
import BrandMark from './BrandMark';
import BrandWordmark from './BrandWordmark';

export default function Navbar({
  user,
  onOpenSidebar,
  onNavigate,
  onOpenProfile,
  onOpenSettings,
  onOpenHelp,
  onLogout,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const displayName = user?.displayName || 'Shop User';
  const email = user?.email || '';
  const avatarInitial = displayName.charAt(0).toUpperCase() || 'U';

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleOpenProfile = () => {
    setProfileOpen(false);
    onOpenProfile?.();
  };

  const handleOpenSettings = (tab = 'shop') => {
    setProfileOpen(false);
    onOpenSettings?.(tab);
  };

  return (
    <header className="navbar no-print">
      <div className="navbar__left">
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <FiMenu />
        </button>
        <button
          type="button"
          className="navbar__brand"
          onClick={() => onNavigate?.('dashboard')}
          aria-label="Go to dashboard"
        >
          <BrandMark size="navbar" />
          <div className="navbar__brand-text">
            <h1 className="navbar__title"><BrandWordmark tone="light" /></h1>
            <p className="navbar__subtitle">Daily Accounts</p>
          </div>
        </button>
      </div>

      <div className="navbar__right" ref={profileRef}>
        <button
          type="button"
          className="profile-menu__trigger"
          onClick={() => setProfileOpen((open) => !open)}
          aria-expanded={profileOpen}
          aria-haspopup="menu"
          aria-label="Open account menu"
        >
          <span className="profile-menu__avatar" aria-hidden="true">{avatarInitial}</span>
          <span className="profile-menu__text">
            <strong>{displayName}</strong>
            <small>{email || 'Signed in'}</small>
          </span>
          <FiChevronDown className="profile-menu__chevron" aria-hidden="true" />
        </button>

        {profileOpen && (
          <div className="profile-menu__dropdown" role="menu">
            <div className="profile-menu__header">
              <span className="profile-menu__avatar profile-menu__avatar--sm" aria-hidden="true">
                {avatarInitial}
              </span>
              <div className="profile-menu__header-text">
                <strong>{displayName}</strong>
                <small>{email || 'Signed in'}</small>
              </div>
            </div>

            <button
              type="button"
              role="menuitem"
              onClick={handleOpenProfile}
            >
              <FiUser aria-hidden="true" />
              <span>My Profile</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleOpenSettings('shop')}
            >
              <FiShoppingBag aria-hidden="true" />
              <span>Shop Details</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleOpenSettings('security')}
            >
              <FiShield aria-hidden="true" />
              <span>Security</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleOpenSettings('preferences')}
            >
              <FiSliders aria-hidden="true" />
              <span>Account Preferences</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setProfileOpen(false);
                onOpenHelp?.();
              }}
            >
              <FiHelpCircle aria-hidden="true" />
              <span>Help &amp; Support</span>
            </button>

            <div className="profile-menu__divider" role="separator" />

            <button
              type="button"
              role="menuitem"
              className="profile-menu__logout"
              onClick={() => {
                setProfileOpen(false);
                onLogout();
              }}
            >
              <FiLogOut aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
