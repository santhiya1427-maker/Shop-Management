import {
  FiGrid,
  FiTrendingUp,
  FiTrendingDown,
  FiLayers,
  FiX,
  FiSquare,
} from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid },
  { id: 'income', label: 'Income', icon: FiTrendingUp },
  { id: 'expense', label: 'Expense', icon: FiTrendingDown },
  { id: 'inventory', label: 'Inventory', icon: FiLayers },
];

export default function Sidebar({ activeSection, onNavigate, isOpen, onClose }) {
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
          <div className="sidebar__logo" aria-hidden="true">
            <FiSquare />
          </div>
          <div className="sidebar__brand-text">
            <span className="sidebar__shop-name">{SHOP_CONFIG.name}</span>
            <span className="sidebar__shop-sub">Business Manager</span>
          </div>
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
