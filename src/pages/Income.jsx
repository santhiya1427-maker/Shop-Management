import { useState, useMemo, useRef, useEffect } from 'react';
import {
  FiPlus,
  FiTrash2,
  FiEdit2,
  FiEye,
  FiPrinter,
  FiMessageCircle,
  FiSearch,
  FiSave,
  FiX,
  FiCheckCircle,
  FiArrowRight,
} from 'react-icons/fi';
import FormField from '../components/FormField';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { SHOP_CONFIG } from '../config';
import { formatINR, parsePositiveAmount } from '../utils/currency';
import { calculateSaleTotal, sumAmounts } from '../utils/calculations';
import { compareRecordsDesc, formatDate, getTodayISO, matchesDateRange } from '../utils/dates';
import { createId, formatBillNumber } from '../utils/id';
import {
  isValidIndianMobile,
  validatePositiveAmount,
  validateRequiredText,
} from '../utils/validation';
import { buildWhatsAppBillUrl } from '../utils/whatsapp';

const createEmptySaleForm = () => ({
  customerName: '',
  customerMobile: '',
  date: getTodayISO(),
  productId: '',
  productName: '',
  productNote: '',
  productAmount: 0,
  hasAdditionalCharges: false,
  additionalCharges: [],
});

const createEmptyOtherIncomeForm = () => ({
  name: '',
  amount: '',
  date: getTodayISO(),
  notes: '',
});

export default function Income({
  sales,
  otherIncomes,
  inventory,
  shopProfile,
  defaultIncomeType = 'Sale',
  nextBillSequence,
  onSaveSale,
  onDeleteSale,
  onSaveOtherIncome,
  onDeleteOtherIncome,
  onViewRecord,
  onPrintBill,
  onNavigateToInventory,
  pendingEdit,
  onClearPendingEdit,
  showToast,
}) {
  const [incomeType, setIncomeType] = useState(defaultIncomeType);
  const [saleForm, setSaleForm] = useState(createEmptySaleForm);
  const [otherForm, setOtherForm] = useState(createEmptyOtherIncomeForm);
  const [editingTarget, setEditingTarget] = useState(null); // { type: 'sale' | 'otherIncome', id, billNumber? }
  const [errors, setErrors] = useState({});
  const [lastSavedSale, setLastSavedSale] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const submittingRef = useRef(false);

  const startEdit = (record) => {
    setErrors({});
    setLastSavedSale(null);
    if (record.recordType === 'sale') {
      setIncomeType('Sale');
      setEditingTarget({
        type: 'sale',
        id: record.id,
        billNumber: record.billNumber,
      });
      const existingCharges = Array.isArray(record.additionalCharges)
        ? record.additionalCharges.map((chg) => ({
            id: chg.id || createId('chg'),
            name: chg.name || '',
            amount: String(chg.amount ?? ''),
          }))
        : [];
      setSaleForm({
        customerName: record.customerName || '',
        customerMobile: record.customerMobile || '',
        date: record.date || getTodayISO(),
        productId: record.productId || '',
        productName: record.productName || '',
        productNote: record.productNote || '',
        productAmount: Number(record.productAmount) || 0,
        hasAdditionalCharges: existingCharges.length > 0,
        additionalCharges: existingCharges,
      });
    } else {
      setIncomeType('Other Income');
      setEditingTarget({ type: 'otherIncome', id: record.id });
      setOtherForm({
        name: record.name || '',
        amount: String(record.amount),
        date: record.date || getTodayISO(),
        notes: record.notes || '',
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (pendingEdit) {
      startEdit(pendingEdit);
      onClearPendingEdit?.();
    }
  }, [pendingEdit, onClearPendingEdit]);

  const saleTotals = useMemo(() => {
    const activeCharges = saleForm.hasAdditionalCharges
      ? saleForm.additionalCharges
      : [];
    return calculateSaleTotal(saleForm.productAmount, activeCharges);
  }, [saleForm.productAmount, saleForm.hasAdditionalCharges, saleForm.additionalCharges]);

  const selectedInventoryItem = useMemo(
    () => inventory.find((item) => item.id === saleForm.productId) || null,
    [inventory, saleForm.productId]
  );

  const isPriceChangedFromCatalogue =
    editingTarget?.type === 'sale' &&
    selectedInventoryItem &&
    Number(selectedInventoryItem.amount) !== Number(saleForm.productAmount);

  const isProductRemovedFromCatalogue =
    editingTarget?.type === 'sale' &&
    Boolean(saleForm.productName) &&
    !selectedInventoryItem;

  const combinedHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [
      ...sales.map((s) => ({
        ...s,
        recordType: 'sale',
        categoryLabel: 'Sale',
        displayTitle: `${s.customerName} — ${s.productName}`,
        displaySub: `${s.billNumber} · ${s.customerMobile}`,
        displayAmount: s.totalAmount,
      })),
      ...otherIncomes.map((inc) => ({
        ...inc,
        recordType: 'otherIncome',
        categoryLabel: 'Other Income',
        displayTitle: inc.name,
        displaySub: inc.notes || '',
        displayAmount: inc.amount,
      })),
    ]
      .filter((row) => {
        if (typeFilter !== 'All' && row.categoryLabel !== typeFilter) return false;
        if (!matchesDateRange(row.date, fromDate, toDate)) return false;
        if (!q) return true;
        return (
          row.displayTitle.toLowerCase().includes(q) ||
          row.displaySub.toLowerCase().includes(q) ||
          row.categoryLabel.toLowerCase().includes(q)
        );
      })
      .sort(compareRecordsDesc);
  }, [sales, otherIncomes, typeFilter, fromDate, toDate, searchQuery]);

  const filteredTotal = useMemo(
    () => sumAmounts(combinedHistory, (item) => item.displayAmount),
    [combinedHistory]
  );

  const resetForms = () => {
    setSaleForm(createEmptySaleForm());
    setOtherForm(createEmptyOtherIncomeForm());
    setEditingTarget(null);
    setErrors({});
  };

  const handleIncomeTypeChange = (nextType) => {
    setIncomeType(nextType);
    setEditingTarget(null);
    setErrors({});
    setLastSavedSale(null);
  };

  const handleProductSelect = (productId) => {
    const chosen = inventory.find((item) => item.id === productId);
    if (!chosen) {
      setSaleForm((prev) => ({
        ...prev,
        productId: '',
        productName: '',
        productNote: '',
        productAmount: 0,
      }));
    } else {
      setSaleForm((prev) => ({
        ...prev,
        productId: chosen.id,
        productName: chosen.name,
        productNote: chosen.note || '',
        productAmount: Number(chosen.amount) || 0,
      }));
    }
    if (errors.productId) setErrors((prev) => ({ ...prev, productId: '' }));
  };

  const handleToggleAdditionalCharges = (checked) => {
    setSaleForm((prev) => ({
      ...prev,
      hasAdditionalCharges: checked,
      additionalCharges:
        checked && prev.additionalCharges.length === 0
          ? [{ id: createId('chg'), name: '', amount: '' }]
          : checked
            ? prev.additionalCharges
            : [],
    }));
    if (!checked) {
      setErrors((prev) => {
        const cleaned = { ...prev };
        Object.keys(cleaned).forEach((k) => {
          if (k.startsWith('charge_')) delete cleaned[k];
        });
        return cleaned;
      });
    }
  };

  const handleAddChargeRow = () => {
    setSaleForm((prev) => ({
      ...prev,
      hasAdditionalCharges: true,
      additionalCharges: [
        ...prev.additionalCharges,
        { id: createId('chg'), name: '', amount: '' },
      ],
    }));
  };

  const handleChargeChange = (chargeId, field, value) => {
    setSaleForm((prev) => ({
      ...prev,
      additionalCharges: prev.additionalCharges.map((chg) =>
        chg.id === chargeId ? { ...chg, [field]: value } : chg
      ),
    }));
    const errKey = `charge_${chargeId}_${field}`;
    if (errors[errKey]) {
      setErrors((prev) => ({ ...prev, [errKey]: '' }));
    }
  };

  const handleRemoveChargeRow = (chargeId) => {
    setSaleForm((prev) => {
      const remaining = prev.additionalCharges.filter((chg) => chg.id !== chargeId);
      return {
        ...prev,
        additionalCharges: remaining,
        hasAdditionalCharges: remaining.length > 0,
      };
    });
  };

  const validateSaleForm = () => {
    const nextErrors = {};

    const nameErr = validateRequiredText(saleForm.customerName, 'Customer Name');
    if (nameErr) nextErrors.customerName = nameErr;

    if (!saleForm.customerMobile.trim()) {
      nextErrors.customerMobile = 'Customer Mobile Number is required.';
    } else if (!isValidIndianMobile(saleForm.customerMobile)) {
      nextErrors.customerMobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    const dateErr = validateRequiredText(saleForm.date, 'Date');
    if (dateErr) nextErrors.date = dateErr;

    if (!saleForm.productName) {
      nextErrors.productId = 'Please select a product from Inventory.';
    }

    if (saleForm.hasAdditionalCharges) {
      saleForm.additionalCharges.forEach((chg) => {
        const chgNameErr = validateRequiredText(chg.name, 'Charge name');
        if (chgNameErr) nextErrors[`charge_${chg.id}_name`] = chgNameErr;

        const chgAmtErr = validatePositiveAmount(chg.amount, 'Charge amount');
        if (chgAmtErr) nextErrors[`charge_${chg.id}_amount`] = chgAmtErr;
      });
    }

    return nextErrors;
  };

  const buildDraftBillObject = () => {
    const activeCharges = saleForm.hasAdditionalCharges
      ? saleForm.additionalCharges.map((chg) => ({
          id: chg.id,
          name: chg.name.trim(),
          amount: parsePositiveAmount(chg.amount) || 0,
        }))
      : [];
    const totals = calculateSaleTotal(saleForm.productAmount, activeCharges);
    const billNumber =
      editingTarget?.type === 'sale'
        ? editingTarget.billNumber
        : formatBillNumber(SHOP_CONFIG.billPrefix, nextBillSequence);

    return {
      id: editingTarget?.type === 'sale' ? editingTarget.id : undefined,
      billNumber,
      date: saleForm.date,
      customerName: saleForm.customerName.trim(),
      customerMobile: saleForm.customerMobile.trim(),
      productId: saleForm.productId,
      productName: saleForm.productName,
      productNote: saleForm.productNote,
      productAmount: totals.productAmount,
      additionalCharges: activeCharges,
      totalAmount: totals.finalTotal,
    };
  };

  const handleSaveSale = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = validateSaleForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted fields before saving the sale.', 'error');
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    const payload = buildDraftBillObject();
    const saved = onSaveSale(payload);
    setLastSavedSale(saved);
    resetForms();

    window.setTimeout(() => {
      submittingRef.current = false;
      setIsSubmitting(false);
    }, 300);
  };

  const handlePrintFromForm = () => {
    const nextErrors = validateSaleForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Please complete required sale details before printing.', 'error');
      return;
    }
    onPrintBill(buildDraftBillObject());
  };

  const handleWhatsAppFromForm = () => {
    const nextErrors = validateSaleForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Please complete required sale details before opening WhatsApp.', 'error');
      return;
    }
    const { url, error } = buildWhatsAppBillUrl(buildDraftBillObject(), shopProfile);
    if (error || !url) {
      showToast(error || 'Unable to generate WhatsApp link.', 'error');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    showToast('WhatsApp opened with prefilled bill summary. Send it manually from WhatsApp.');
  };

  const handleSaveOtherIncome = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {
      name: validateRequiredText(otherForm.name, 'Income Name'),
      amount: validatePositiveAmount(otherForm.amount, 'Amount'),
      date: validateRequiredText(otherForm.date, 'Date'),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    submittingRef.current = true;
    const isEditing = editingTarget?.type === 'otherIncome';
    onSaveOtherIncome({
      id: isEditing ? editingTarget.id : undefined,
      name: otherForm.name.trim(),
      amount: parsePositiveAmount(otherForm.amount),
      date: otherForm.date,
      notes: otherForm.notes.trim(),
    });
    setOtherForm(createEmptyOtherIncomeForm());
    setEditingTarget(null);
    setErrors({});
    window.setTimeout(() => {
      submittingRef.current = false;
    }, 300);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.recordType === 'sale') {
      onDeleteSale(deleteTarget.id);
      if (lastSavedSale?.id === deleteTarget.id) {
        setLastSavedSale(null);
      }
    } else {
      onDeleteOtherIncome(deleteTarget.id);
    }
    if (editingTarget?.id === deleteTarget.id) {
      resetForms();
    }
    setDeleteTarget(null);
  };

  const savedWhatsApp = lastSavedSale ? buildWhatsAppBillUrl(lastSavedSale, shopProfile) : null;
  const hasActiveFilters =
    Boolean(searchQuery) ||
    typeFilter !== 'All' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <div className="page-stack">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">
              {editingTarget ? `Edit ${incomeType}` : 'Record Income'}
            </h2>
            <p className="card__subtitle">
              Choose Sale for customer billing or Other Income for miscellaneous earnings.
            </p>
          </div>
          {editingTarget && <span className="badge badge--amber">Editing Mode</span>}
        </div>

        <div className="category-picker">
          <FormField label="Income Category" htmlFor="income-type-select" required>
            <select
              id="income-type-select"
              className="input input--prominent"
              value={incomeType}
              onChange={(e) => handleIncomeTypeChange(e.target.value)}
            >
              <option value="Sale">Sale</option>
              <option value="Other Income">Other Income</option>
            </select>
          </FormField>
        </div>

        {lastSavedSale && incomeType === 'Sale' && !editingTarget && (
          <div className="saved-bill-banner" role="status">
            <div className="saved-bill-banner__info">
              <FiCheckCircle className="saved-bill-banner__icon" aria-hidden="true" />
              <div>
                <strong>
                  Bill {lastSavedSale.billNumber} saved ({formatINR(lastSavedSale.totalAmount)})
                </strong>
                <p>
                  Customer: {lastSavedSale.customerName} · {lastSavedSale.productName}. Send on WhatsApp opens a prefilled message for you to send manually.
                </p>
              </div>
            </div>
            <div className="saved-bill-banner__actions">
              <button
                type="button"
                className="btn btn--outline btn--sm"
                onClick={() => onPrintBill(lastSavedSale)}
              >
                <FiPrinter aria-hidden="true" />
                <span>Print Bill</span>
              </button>
              {savedWhatsApp?.url && (
                <a
                  href={savedWhatsApp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--whatsapp btn--sm"
                >
                  <FiMessageCircle aria-hidden="true" />
                  <span>WhatsApp Bill</span>
                </a>
              )}
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setLastSavedSale(null)}
                aria-label="Dismiss saved bill banner"
              >
                <FiX />
              </button>
            </div>
          </div>
        )}

        {incomeType === 'Sale' ? (
          <form onSubmit={handleSaveSale} className="sale-form" noValidate>
            <div className="form-section">
              <h3 className="form-section__title">Customer Details</h3>
              <div className="form-grid">
                <FormField
                  label="Customer Name"
                  htmlFor="sale-customer-name"
                  required
                  error={errors.customerName}
                >
                  <input
                    id="sale-customer-name"
                    type="text"
                    className={`input ${errors.customerName ? 'input--error' : ''}`}
                    placeholder="Enter customer full name"
                    value={saleForm.customerName}
                    onChange={(e) => {
                      setSaleForm((prev) => ({ ...prev, customerName: e.target.value }));
                      if (errors.customerName) {
                        setErrors((prev) => ({ ...prev, customerName: '' }));
                      }
                    }}
                  />
                </FormField>

                <FormField
                  label="Customer Mobile Number"
                  htmlFor="sale-customer-mobile"
                  required
                  error={errors.customerMobile}
                  hint="Indian 10-digit number (e.g., 9876543210)"
                >
                  <input
                    id="sale-customer-mobile"
                    type="tel"
                    inputMode="tel"
                    className={`input ${errors.customerMobile ? 'input--error' : ''}`}
                    placeholder="e.g., 9876543210"
                    value={saleForm.customerMobile}
                    onChange={(e) => {
                      setSaleForm((prev) => ({ ...prev, customerMobile: e.target.value }));
                      if (errors.customerMobile) {
                        setErrors((prev) => ({ ...prev, customerMobile: '' }));
                      }
                    }}
                  />
                </FormField>

                <FormField
                  label="Bill Date"
                  htmlFor="sale-date"
                  required
                  error={errors.date}
                >
                  <input
                    id="sale-date"
                    type="date"
                    className={`input ${errors.date ? 'input--error' : ''}`}
                    value={saleForm.date}
                    onChange={(e) => {
                      setSaleForm((prev) => ({ ...prev, date: e.target.value }));
                      if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                    }}
                  />
                </FormField>
              </div>
            </div>

            <div className="form-section">
              <h3 className="form-section__title">Product Details</h3>

              {inventory.length === 0 && !saleForm.productName ? (
                <div className="inline-empty">
                  <p>
                    No products exist in Inventory yet. Add products first to select them in a Sale bill.
                  </p>
                  <button
                    type="button"
                    className="btn btn--teal btn--sm"
                    onClick={onNavigateToInventory}
                  >
                    <span>Go to Inventory</span>
                    <FiArrowRight aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="form-grid">
                  <FormField
                    label="Product Name"
                    htmlFor="sale-product"
                    required
                    error={errors.productId}
                    className="form-grid__full"
                  >
                    <select
                      id="sale-product"
                      className={`input ${errors.productId ? 'input--error' : ''}`}
                      value={selectedInventoryItem ? saleForm.productId : ''}
                      onChange={(e) => handleProductSelect(e.target.value)}
                    >
                      <option value="">Select a product from Inventory</option>
                      {inventory.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.category} — {item.name} ({formatINR(item.amount)})
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {saleForm.productName && (
                    <div className="product-preview form-grid__full">
                      <div className="product-preview__info">
                        <span className="product-preview__label">Selected Product</span>
                        <strong className="product-preview__name">
                          {saleForm.productName}
                        </strong>
                        <p className="product-preview__note">
                          {saleForm.productNote || 'No note saved for this product.'}
                        </p>
                        {isPriceChangedFromCatalogue && (
                          <p className="product-preview__hint">
                            Keeping original bill price ({formatINR(saleForm.productAmount)}). Current catalogue price is {formatINR(selectedInventoryItem.amount)}.
                          </p>
                        )}
                        {isProductRemovedFromCatalogue && (
                          <p className="product-preview__hint">
                            This product was removed from Inventory, so its original name and price are preserved for this saved bill.
                          </p>
                        )}
                      </div>
                      <div className="product-preview__price">
                        <span className="product-preview__label">Product Amount</span>
                        <strong>{formatINR(saleForm.productAmount)}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="form-section">
              <div className="charges-header">
                <label className="checkbox-label" htmlFor="toggle-other-charges">
                  <input
                    id="toggle-other-charges"
                    type="checkbox"
                    checked={saleForm.hasAdditionalCharges}
                    onChange={(e) => handleToggleAdditionalCharges(e.target.checked)}
                  />
                  <span>Add Other Charges (optional)</span>
                </label>

                {saleForm.hasAdditionalCharges && (
                  <button
                    type="button"
                    className="btn btn--outline btn--sm"
                    onClick={handleAddChargeRow}
                  >
                    <FiPlus aria-hidden="true" />
                    <span>Add Charge</span>
                  </button>
                )}
              </div>

              {saleForm.hasAdditionalCharges && (
                <div className="charges-list">
                  {saleForm.additionalCharges.map((chg, idx) => (
                    <div className="charge-row" key={chg.id}>
                      <FormField
                        label={idx === 0 ? 'Charge Name' : ''}
                        htmlFor={`chg-name-${chg.id}`}
                        error={errors[`charge_${chg.id}_name`]}
                      >
                        <input
                          id={`chg-name-${chg.id}`}
                          type="text"
                          className={`input ${errors[`charge_${chg.id}_name`] ? 'input--error' : ''}`}
                          placeholder="e.g., Gift Wrapping, Delivery, GST"
                          value={chg.name}
                          onChange={(e) =>
                            handleChargeChange(chg.id, 'name', e.target.value)
                          }
                        />
                      </FormField>

                      <FormField
                        label={idx === 0 ? 'Charge Amount (₹)' : ''}
                        htmlFor={`chg-amt-${chg.id}`}
                        error={errors[`charge_${chg.id}_amount`]}
                      >
                        <input
                          id={`chg-amt-${chg.id}`}
                          type="number"
                          min="0"
                          step="any"
                          className={`input ${errors[`charge_${chg.id}_amount`] ? 'input--error' : ''}`}
                          placeholder="e.g., 150"
                          value={chg.amount}
                          onChange={(e) =>
                            handleChargeChange(chg.id, 'amount', e.target.value)
                          }
                        />
                      </FormField>

                      <button
                        type="button"
                        className="btn btn--ghost btn--icon btn--danger-text charge-row__remove"
                        onClick={() => handleRemoveChargeRow(chg.id)}
                        title="Remove charge"
                        aria-label="Remove additional charge"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bill-summary-box">
              <div className="bill-summary-box__row">
                <span>Product Amount</span>
                <span>{formatINR(saleTotals.productAmount)}</span>
              </div>
              {saleForm.hasAdditionalCharges && (
                <div className="bill-summary-box__row">
                  <span>Total Additional Charges</span>
                  <span>{formatINR(saleTotals.chargesTotal)}</span>
                </div>
              )}
              <div className="bill-summary-box__total">
                <span>Final Bill Total</span>
                <strong>{formatINR(saleTotals.finalTotal)}</strong>
              </div>
            </div>

            <p className="info-note">
              No GST is added automatically. Include GST only by adding it as an additional charge above. Clicking <strong>Send Bill on WhatsApp</strong> opens WhatsApp with a prefilled summary for you to send manually.
            </p>

            <div className="form-actions form-actions--spread">
              <div className="form-actions__group">
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={handlePrintFromForm}
                >
                  <FiPrinter aria-hidden="true" />
                  <span>Print Bill</span>
                </button>
                <button
                  type="button"
                  className="btn btn--whatsapp"
                  onClick={handleWhatsAppFromForm}
                >
                  <FiMessageCircle aria-hidden="true" />
                  <span>Send Bill on WhatsApp</span>
                </button>
              </div>

              <div className="form-actions__group">
                <button type="button" className="btn btn--outline" onClick={resetForms}>
                  <FiX aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  className="btn btn--teal"
                  disabled={isSubmitting}
                >
                  <FiSave aria-hidden="true" />
                  <span>
                    {editingTarget?.type === 'sale' ? 'Update Sale' : 'Save Sale'}
                  </span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveOtherIncome} className="form-grid" noValidate>
            <FormField
              label="Income Name"
              htmlFor="oth-inc-name"
              required
              error={errors.name}
            >
              <input
                id="oth-inc-name"
                type="text"
                className={`input ${errors.name ? 'input--error' : ''}`}
                placeholder="e.g., Service Charge"
                value={otherForm.name}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, name: e.target.value }));
                  if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Amount (₹)"
              htmlFor="oth-inc-amount"
              required
              error={errors.amount}
            >
              <input
                id="oth-inc-amount"
                type="number"
                min="0"
                step="any"
                className={`input ${errors.amount ? 'input--error' : ''}`}
                placeholder="e.g., 500"
                value={otherForm.amount}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, amount: e.target.value }));
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Date"
              htmlFor="oth-inc-date"
              required
              error={errors.date}
            >
              <input
                id="oth-inc-date"
                type="date"
                className={`input ${errors.date ? 'input--error' : ''}`}
                value={otherForm.date}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, date: e.target.value }));
                  if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                }}
              />
            </FormField>

            <FormField label="Optional Notes" htmlFor="oth-inc-notes">
              <input
                id="oth-inc-notes"
                type="text"
                className="input"
                placeholder="Add any extra details (optional)"
                value={otherForm.notes}
                onChange={(e) =>
                  setOtherForm((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </FormField>

            <div className="form-actions form-grid__full">
              <button type="button" className="btn btn--outline" onClick={resetForms}>
                <FiX aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button type="submit" className="btn btn--teal">
                {editingTarget?.type === 'otherIncome' ? (
                  <FiSave aria-hidden="true" />
                ) : (
                  <FiPlus aria-hidden="true" />
                )}
                <span>
                  {editingTarget?.type === 'otherIncome'
                    ? 'Update Income'
                    : 'Save Other Income'}
                </span>
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">
              Income History ({combinedHistory.length})
            </h2>
            <p className="card__subtitle">
              Saved sales bills and other income transactions sorted by most recent first
            </p>
          </div>
          <div className="total-pill total-pill--teal">
            Total Shown: <strong>{formatINR(filteredTotal)}</strong>
          </div>
        </div>

        <div className="filter-bar filter-bar--wrap">
          <div className="search-input">
            <FiSearch className="search-input__icon" aria-hidden="true" />
            <input
              type="text"
              className="input input--with-icon"
              placeholder="Search customer, bill no., product, or income name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search income transactions"
            />
          </div>

          <select
            className="input filter-bar__select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter by income category"
          >
            <option value="All">All Categories</option>
            <option value="Sale">Sale</option>
            <option value="Other Income">Other Income</option>
          </select>

          <div className="filter-bar__date-range">
            <div className="filter-bar__date-field">
              <label className="filter-bar__date-label" htmlFor="income-history-from-date">
                From Date
              </label>
              <input
                id="income-history-from-date"
                type="date"
                className="input filter-bar__date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="filter-bar__date-field">
              <label className="filter-bar__date-label" htmlFor="income-history-to-date">
                To Date
              </label>
              <input
                id="income-history-to-date"
                type="date"
                className="input filter-bar__date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setSearchQuery('');
                setTypeFilter('All');
                setFromDate('');
                setToDate('');
              }}
            >
              Clear
            </button>
          )}
        </div>

        <DataTable
          columns={[
            {
              key: 'date',
              label: 'Date',
              render: (row) => formatDate(row.date),
            },
            {
              key: 'categoryLabel',
              label: 'Category',
              render: (row) => (
                <span
                  className={`badge ${
                    row.recordType === 'sale' ? 'badge--teal' : 'badge--navy'
                  }`}
                >
                  {row.categoryLabel}
                </span>
              ),
            },
            {
              key: 'displayTitle',
              label: 'Item / Description',
              render: (row) => (
                <div className="cell-stack">
                  <strong className="text-navy">{row.displayTitle}</strong>
                  {row.displaySub && <span className="cell-sub">{row.displaySub}</span>}
                </div>
              ),
            },
            {
              key: 'displayAmount',
              label: 'Amount',
              align: 'right',
              render: (row) => (
                <strong className="text-teal">{formatINR(row.displayAmount)}</strong>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'center',
              render: (row) => (
                <div className="row-actions">
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    title="View details"
                    aria-label={`View ${row.displayTitle}`}
                    onClick={() => onViewRecord(row)}
                  >
                    <FiEye />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    title="Edit record"
                    aria-label={`Edit ${row.displayTitle}`}
                    onClick={() => startEdit(row)}
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--danger-text"
                    title="Delete record"
                    aria-label={`Delete ${row.displayTitle}`}
                    onClick={() => setDeleteTarget(row)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ),
            },
          ]}
          rows={combinedHistory}
          emptyTitle="No income records found"
          emptyDescription={
            sales.length === 0 && otherIncomes.length === 0
              ? 'Save your first Sale bill or Other Income entry above.'
              : 'No income records match your current filters.'
          }
        />
      </section>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title={deleteTarget?.recordType === 'sale' ? 'Delete Sale Bill' : 'Delete Income'}
        message={
          deleteTarget
            ? `Delete "${deleteTarget.displayTitle}" (${formatINR(deleteTarget.displayAmount)})? Dashboard totals will recalculate automatically.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
