import { useEffect } from 'react';
import { FiX, FiPrinter, FiMessageCircle, FiEdit2 } from 'react-icons/fi';
import { formatINR } from '../utils/currency';
import { formatDate } from '../utils/dates';
import { buildWhatsAppBillUrl } from '../utils/whatsapp';

export default function TransactionDetailsModal({
  record,
  shopProfile,
  onClose,
  onEdit,
  onPrintBill,
}) {
  useEffect(() => {
    if (!record) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const isSale = record.recordType === 'sale';
  const isOtherIncome = record.recordType === 'otherIncome';
  const isPurchase = record.recordType === 'purchase';
  const isOtherExpense = record.recordType === 'otherExpense';

  const whatsapp = isSale ? buildWhatsAppBillUrl(record, shopProfile) : null;

  const getTitle = () => {
    if (isSale) return `Sale Bill — ${record.billNumber}`;
    if (isOtherIncome) return 'Other Income Details';
    if (isPurchase) return 'Purchase Expense Details';
    return 'Other Expense Details';
  };

  return (
    <div
      className="modal-overlay no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-modal-title"
      onClick={onClose}
    >
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 id="details-modal-title" className="modal__title">
            {getTitle()}
          </h2>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={onClose}
            aria-label="Close details"
          >
            <FiX />
          </button>
        </div>

        <div className="modal__body">
          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-item__label">Date</span>
              <span className="detail-item__value">{formatDate(record.date)}</span>
            </div>
            <div className="detail-item">
              <span className="detail-item__label">Category</span>
              <span className="detail-item__value">
                {isSale && <span className="badge badge--teal">Sale</span>}
                {isOtherIncome && <span className="badge badge--navy">Other Income</span>}
                {isPurchase && (
                  <span className="badge badge--amber">
                    Purchase — {record.category}
                  </span>
                )}
                {isOtherExpense && (
                  <span className="badge badge--rose">
                    Other Expense — {record.category}
                  </span>
                )}
              </span>
            </div>

            {isSale && (
              <>
                <div className="detail-item">
                  <span className="detail-item__label">Bill Number</span>
                  <span className="detail-item__value">{record.billNumber}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Customer Name</span>
                  <span className="detail-item__value">{record.customerName}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Customer Mobile</span>
                  <span className="detail-item__value">{record.customerMobile}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Product</span>
                  <span className="detail-item__value">{record.productName}</span>
                </div>
                {record.productNote && (
                  <div className="detail-item detail-item--full">
                    <span className="detail-item__label">Product Note</span>
                    <span className="detail-item__value">{record.productNote}</span>
                  </div>
                )}
                <div className="detail-item detail-item--full">
                  <div className="bill-breakdown">
                    <div className="bill-breakdown__row">
                      <span>Product Amount</span>
                      <strong>{formatINR(record.productAmount)}</strong>
                    </div>
                    {Array.isArray(record.additionalCharges) &&
                      record.additionalCharges.map((chg) => (
                        <div className="bill-breakdown__row" key={chg.id || chg.name}>
                          <span>{chg.name}</span>
                          <span>{formatINR(chg.amount)}</span>
                        </div>
                      ))}
                    <div className="bill-breakdown__total">
                      <span>Final Bill Total</span>
                      <strong>{formatINR(record.totalAmount)}</strong>
                    </div>
                  </div>
                </div>
              </>
            )}

            {isOtherIncome && (
              <>
                <div className="detail-item">
                  <span className="detail-item__label">Income Name</span>
                  <span className="detail-item__value">{record.name}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Amount</span>
                  <span className="detail-item__value detail-item__amount text-teal">
                    {formatINR(record.amount)}
                  </span>
                </div>
                <div className="detail-item detail-item--full">
                  <span className="detail-item__label">Notes</span>
                  <span className="detail-item__value">{record.notes || '—'}</span>
                </div>
              </>
            )}

            {isPurchase && (
              <>
                <div className="detail-item">
                  <span className="detail-item__label">Purchase Item</span>
                  <span className="detail-item__value">{record.itemName}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Amount</span>
                  <span className="detail-item__value detail-item__amount text-rose">
                    {formatINR(record.amount)}
                  </span>
                </div>
                <div className="detail-item detail-item--full">
                  <span className="detail-item__label">Notes</span>
                  <span className="detail-item__value">{record.notes || '—'}</span>
                </div>
              </>
            )}

            {isOtherExpense && (
              <>
                <div className="detail-item">
                  <span className="detail-item__label">Description</span>
                  <span className="detail-item__value">{record.description}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-item__label">Amount</span>
                  <span className="detail-item__value detail-item__amount text-rose">
                    {formatINR(record.amount)}
                  </span>
                </div>
                <div className="detail-item detail-item--full">
                  <span className="detail-item__label">Notes</span>
                  <span className="detail-item__value">{record.notes || '—'}</span>
                </div>
              </>
            )}
          </div>

          {isSale && whatsapp?.url && (
            <p className="info-note">
              Clicking <strong>Send on WhatsApp</strong> opens WhatsApp with a prefilled bill summary so you can review and send it directly to +{whatsapp.normalizedPhone}.
            </p>
          )}
        </div>

        <div className="modal__footer modal__footer--wrap">
          {isSale && (
            <>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => onPrintBill(record)}
              >
                <FiPrinter aria-hidden="true" />
                <span>Print Bill</span>
              </button>
              {whatsapp?.url && (
                <a
                  href={whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp"
                >
                  <FiMessageCircle aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </a>
              )}
            </>
          )}
          {onEdit && (
            <button
              type="button"
              className="btn btn--teal"
              onClick={() => {
                onClose();
                onEdit(record);
              }}
            >
              <FiEdit2 aria-hidden="true" />
              <span>Edit</span>
            </button>
          )}
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
