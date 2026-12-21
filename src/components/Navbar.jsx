import { useEffect, useRef, useState } from 'react';
import {
  FiChevronDown,
  FiLogOut,
  FiMenu,
  FiSettings,
  FiSquare,
  FiUser,
} from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';

export default function Navbar({ onOpenSidebar, onProfileAction, onLogout }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleProfileAction = (message) => {
    setProfileOpen(false);
    onProfileAction?.(message);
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
        <div className="navbar__brand">
          <div className="navbar__brand-logo" aria-hidden="true">
            <FiSquare />
          </div>
          <div className="navbar__brand-text">
            <h1 className="navbar__title">{SHOP_CONFIG.name}</h1>
            <p className="navbar__subtitle">Daily Accounts</p>
          </div>
        </div>
      </div>

      <div className="navbar__right" ref={profileRef}>
        <button
          type="button"
          className="profile-menu__trigger"
          onClick={() => setProfileOpen((open) => !open)}
          aria-expanded={profileOpen}
          aria-haspopup="menu"
        >
          <span className="profile-menu__avatar" aria-hidden="true">S</span>
          <span className="profile-menu__text">
            <strong>Shop Owner</strong>
            <small>Administrator</small>
          </span>
          <FiChevronDown className="profile-menu__chevron" aria-hidden="true" />
        </button>

        {profileOpen && (
          <div className="profile-menu__dropdown" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleProfileAction('Profile details opened in demo mode.')}
            >
              <FiUser aria-hidden="true" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => handleProfileAction('Account Settings will be available in a future update.')}
            >
              <FiSettings aria-hidden="true" />
              <span>Account Settings</span>
            </button>
            <button
              type="button"
              role="menuitem"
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
