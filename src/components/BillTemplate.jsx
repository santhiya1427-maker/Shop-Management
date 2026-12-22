import { SHOP_CONFIG } from '../config';
import { formatINR } from '../utils/currency';
import { formatDate } from '../utils/dates';

export default function BillTemplate({ bill, shopProfile }) {
  if (!bill) return null;

  const shop = { ...SHOP_CONFIG, ...shopProfile };
  const charges = Array.isArray(bill.additionalCharges) ? bill.additionalCharges : [];
  const chargesTotal = charges.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);

  return (
    <section id="printable-bill" className="print-only" aria-label="Printable Customer Bill">
      <div className="bill-sheet">
        <header className="bill-sheet__header">
          <div>
            <h1 className="bill-sheet__shop">{shop.name}</h1>
            <p className="bill-sheet__tagline">{shop.tagline}</p>
            <p className="bill-sheet__contact">{shop.address}</p>
            <p className="bill-sheet__contact">
              {shop.phone}
              {shop.email ? ` · ${shop.email}` : ''}
            </p>
          </div>
          <div className="bill-sheet__meta">
            <p className="bill-sheet__label">CUSTOMER BILL</p>
            <p>
              <strong>Bill No:</strong> {bill.billNumber || 'DRAFT'}
            </p>
            <p>
              <strong>Date:</strong> {formatDate(bill.date)}
            </p>
          </div>
        </header>

        <div className="bill-sheet__divider" />

        <div className="bill-sheet__customer">
          <div>
            <span className="bill-sheet__section-label">Billed To</span>
            <p className="bill-sheet__customer-name">{bill.customerName}</p>
            <p className="bill-sheet__customer-phone">Mobile: {bill.customerMobile}</p>
          </div>
        </div>

        <table className="bill-sheet__table">
          <thead>
            <tr>
              <th>Description</th>
              <th className="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div className="bill-sheet__item-name">{bill.productName}</div>
                {bill.productNote && (
                  <div className="bill-sheet__item-note">{bill.productNote}</div>
                )}
              </td>
              <td className="text-right">{formatINR(bill.productAmount)}</td>
            </tr>

            {charges.map((charge) => (
              <tr key={charge.id || charge.name}>
                <td>
                  <div className="bill-sheet__item-name">{charge.name}</div>
                  <div className="bill-sheet__item-note">Additional Charge</div>
                </td>
                <td className="text-right">{formatINR(charge.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="bill-sheet__totals">
          <div className="bill-sheet__total-row">
            <span>Product Amount</span>
            <span>{formatINR(bill.productAmount)}</span>
          </div>
          {charges.length > 0 && (
            <div className="bill-sheet__total-row">
              <span>Additional Charges</span>
              <span>{formatINR(chargesTotal)}</span>
            </div>
          )}
          <div className="bill-sheet__grand-total">
            <span>Final Bill Total</span>
            <span>{formatINR(bill.totalAmount)}</span>
          </div>
        </div>

        <footer className="bill-sheet__footer">
          <p>Thank you for your business with {shop.name}!</p>
          <p className="bill-sheet__small">
            This is a computer-generated bill.
          </p>
        </footer>
      </div>
    </section>
  );
}
