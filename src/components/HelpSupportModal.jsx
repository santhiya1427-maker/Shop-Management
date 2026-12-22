import { useEffect } from 'react';
import { FiHelpCircle, FiMail, FiMapPin, FiPhone, FiX } from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';

export default function HelpSupportModal({ isOpen, shopProfile = SHOP_CONFIG, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const shop = { ...SHOP_CONFIG, ...shopProfile };

  return (
    <div
      className="modal-overlay no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={onClose}
    >
      <div className="modal" onClick={(event) => event.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__title-row">
            <span className="modal__info-icon" aria-hidden="true">
              <FiHelpCircle />
            </span>
            <h2 id="help-modal-title" className="modal__title">
              Help &amp; Support
            </h2>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            aria-label="Close help dialog"
          >
            <FiX />
          </button>
        </div>

        <div className="modal__body">
          <div className="help-contact-card">
            <p className="help-contact-card__title">{shop.name}</p>
            <div className="help-contact-list">
              <div className="help-contact-item">
                <FiMapPin aria-hidden="true" />
                <span>{shop.address}</span>
              </div>
              <a
                className="help-contact-item help-contact-link"
                href={`tel:${shop.phone}`}
                aria-label={`Call ${shop.name} at ${shop.phone}`}
              >
                <FiPhone aria-hidden="true" />
                <span>{shop.phone}</span>
              </a>
              <a
                className="help-contact-item help-contact-link"
                href={`mailto:${shop.email}`}
                aria-label={`Email ${shop.name} at ${shop.email}`}
              >
                <FiMail aria-hidden="true" />
                <span>{shop.email}</span>
              </a>
            </div>
          </div>

          <div className="help-tips">
            <h3 className="help-tips__title">Quick Notes</h3>
            <ul className="help-tips__list">
              <li>
                <strong>Data Storage:</strong> Inventory, sales, income, expenses, and shop preferences are saved automatically in this browser. Clearing browser data will remove local records.
              </li>
              <li>
                <strong>Bills &amp; WhatsApp:</strong> Printing opens your browser&apos;s print dialog. WhatsApp opens a prefilled bill message for you to review and send manually.
              </li>
              <li>
                <strong>Password Help:</strong> Change your password or send a reset link anytime from <strong>Account Settings → Login &amp; Security</strong>.
              </li>
            </ul>
          </div>
        </div>

        <div className="modal__footer">
          <button type="button" className="btn btn--navy" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
