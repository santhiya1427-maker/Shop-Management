import { useEffect } from 'react';
import {
  FiGrid,
  FiTrendingUp,
  FiTrendingDown,
  FiLayers,
  FiX,
} from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';
import BrandMark from './BrandMark';
import BrandWordmark from './BrandWordmark';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
  { id: 'income', label: 'Income', icon: FiTrendingUp },
  { id: 'expense', label: 'Expense', icon: FiTrendingDown },
  { id: 'inventory', label: 'Inventory', icon: FiLayers },
];

export default function Sidebar({ activeSection, onNavigate, isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleNavClick = (sectionId) => {
    onNavigate(sectionId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop no-print"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar no-print ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <button
            type="button"
            className="sidebar__brand-link"
            onClick={() => handleNavClick('dashboard')}
            aria-label="Go to dashboard"
          >
            <BrandMark size="sidebar" />
            <div className="sidebar__brand-text">
              <span className="sidebar__shop-name"><BrandWordmark tone="dark" /></span>
              <span className="sidebar__shop-sub">Business Manager</span>
            </div>
          </button>
          <button
            type="button"
            className="sidebar__close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <FiX />
          </button>
        </div>

        <nav className="sidebar__nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="sidebar__link-icon" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar__footer">
          <p className="sidebar__footer-title">Local Browser Storage</p>
          <p className="sidebar__footer-note">
            Data is saved automatically in this browser.
          </p>
        </div>
      </aside>
    </>
  );
}
