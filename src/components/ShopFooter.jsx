import { FiMail, FiMapPin, FiPhone } from 'react-icons/fi';
import { SHOP_CONFIG } from '../config';
import BrandWordmark from './BrandWordmark';

export default function ShopFooter({ variant = 'page', shopProfile }) {
  const isCompact = variant === 'compact';
  const shop = { ...SHOP_CONFIG, ...shopProfile };

  return (
    <footer
      className={`shop-footer ${isCompact ? 'shop-footer--compact' : ''}`}
      aria-label="Shop details"
    >
      <div className="shop-footer__inner">
        <div className="shop-footer__brand">
          <span className="shop-footer__name">
            {shop.name.toUpperCase() === SHOP_CONFIG.name ? (
              <BrandWordmark tone="light" />
            ) : (
              shop.name
            )}
          </span>
        </div>

        <div className="shop-footer__details">
          <div className="shop-footer__item">
            <FiMapPin className="shop-footer__icon" aria-hidden="true" />
            <span>{shop.address}</span>
          </div>

          <a
            className="shop-footer__item shop-footer__link"
            href={`tel:${shop.phone}`}
            aria-label={`Call ${shop.name} at ${shop.phone}`}
          >
            <FiPhone className="shop-footer__icon" aria-hidden="true" />
            <span>{shop.phone}</span>
          </a>

          <a
            className="shop-footer__item shop-footer__link"
            href={`mailto:${shop.email}`}
            aria-label={`Email ${shop.name} at ${shop.email}`}
          >
            <FiMail className="shop-footer__icon" aria-hidden="true" />
            <span>{shop.email}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
