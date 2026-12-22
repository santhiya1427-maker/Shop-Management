import { useState, useMemo, useRef, useEffect } from 'react';
import {
  FiEdit2,
  FiTrash2,
  FiEye,
  FiSearch,
  FiSave,
  FiPlus,
  FiX,
} from 'react-icons/fi';
import FormField from '../components/FormField';
import CategorySelector from '../components/CategorySelector';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { formatINR, parsePositiveAmount } from '../utils/currency';
import { compareRecordsDesc, formatDate, getTodayISO, matchesDateRange } from '../utils/dates';
import { validatePositiveAmount, validateRequiredText } from '../utils/validation';
import { sumAmounts } from '../utils/calculations';

const createEmptyPurchase = () => ({
  category: '',
  itemName: '',
  amount: '',
  date: getTodayISO(),
  notes: '',
});

const createEmptyOtherExpense = () => ({
  category: '',
  description: '',
  amount: '',
  date: getTodayISO(),
  notes: '',
});

export default function Expense({
  purchases,
  otherExpenses,
  purchaseCategories,
  otherExpenseCategories,
  defaultExpenseType = 'Purchase',
  onAddPurchaseCategory,
  onAddOtherExpenseCategory,
  onSavePurchase,
  onDeletePurchase,
  onSaveOtherExpense,
  onDeleteOtherExpense,
  onViewRecord,
  pendingEdit,
  onClearPendingEdit,
  showToast,
}) {
  const [expenseType, setExpenseType] = useState(defaultExpenseType);
  const [purchaseForm, setPurchaseForm] = useState(createEmptyPurchase);
  const [otherForm, setOtherForm] = useState(createEmptyOtherExpense);
  const [editingTarget, setEditingTarget] = useState(null); // { type: 'purchase' | 'otherExpense', id }
  const [errors, setErrors] = useState({});

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [subCategoryFilter, setSubCategoryFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const submittingRef = useRef(false);

  const startEdit = (record) => {
    setErrors({});
    if (record.recordType === 'purchase') {
      setExpenseType('Purchase');
      setEditingTarget({ type: 'purchase', id: record.id });
      setPurchaseForm({
        category: record.category || '',
        itemName: record.itemName || '',
        amount: String(record.amount),
        date: record.date || getTodayISO(),
        notes: record.notes || '',
      });
    } else {
      setExpenseType('Other Expense');
      setEditingTarget({ type: 'otherExpense', id: record.id });
      setOtherForm({
        category: record.category || '',
        description: record.description || '',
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

  const allPurchaseCategories = useMemo(() => {
    const set = new Set(purchaseCategories);
    purchases.forEach((p) => p.category && set.add(p.category));
    return Array.from(set);
  }, [purchaseCategories, purchases]);

  const allOtherCategories = useMemo(() => {
    const set = new Set(otherExpenseCategories);
    otherExpenses.forEach((e) => e.category && set.add(e.category));
    return Array.from(set);
  }, [otherExpenseCategories, otherExpenses]);

  const filterSubCategories = useMemo(() => {
    if (typeFilter === 'Purchase') return allPurchaseCategories;
    if (typeFilter === 'Other Expense') return allOtherCategories;
    return Array.from(new Set([...allPurchaseCategories, ...allOtherCategories]));
  }, [typeFilter, allPurchaseCategories, allOtherCategories]);

  const combinedHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [
      ...purchases.map((p) => ({
        ...p,
        recordType: 'purchase',
        mainCategory: 'Purchase',
        displayTitle: p.itemName,
      })),
      ...otherExpenses.map((e) => ({
        ...e,
        recordType: 'otherExpense',
        mainCategory: 'Other Expense',
        displayTitle: e.description,
      })),
    ]
      .filter((row) => {
        if (typeFilter !== 'All' && row.mainCategory !== typeFilter) return false;
        if (subCategoryFilter !== 'All' && row.category !== subCategoryFilter) return false;
        if (!matchesDateRange(row.date, fromDate, toDate)) return false;
        if (!q) return true;
        return (
          row.displayTitle.toLowerCase().includes(q) ||
          (row.category || '').toLowerCase().includes(q) ||
          (row.notes || '').toLowerCase().includes(q) ||
          row.mainCategory.toLowerCase().includes(q)
        );
      })
      .sort(compareRecordsDesc);
  }, [purchases, otherExpenses, typeFilter, subCategoryFilter, fromDate, toDate, searchQuery]);

  const filteredTotal = useMemo(
    () => sumAmounts(combinedHistory, (item) => item.amount),
    [combinedHistory]
  );

  const resetForms = () => {
    setPurchaseForm(createEmptyPurchase());
    setOtherForm(createEmptyOtherExpense());
    setEditingTarget(null);
    setErrors({});
  };

  const handleTypeChange = (nextType) => {
    setExpenseType(nextType);
    setEditingTarget(null);
    setErrors({});
  };

  const handlePurchaseSubmit = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {
      category: validateRequiredText(purchaseForm.category, 'Purchase Category Name'),
      itemName: validateRequiredText(purchaseForm.itemName, 'Purchase Item Name'),
      amount: validatePositiveAmount(purchaseForm.amount, 'Amount'),
      date: validateRequiredText(purchaseForm.date, 'Date'),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    submittingRef.current = true;
    const isEditing = editingTarget?.type === 'purchase';
    onSavePurchase({
      id: isEditing ? editingTarget.id : undefined,
      category: purchaseForm.category.trim(),
      itemName: purchaseForm.itemName.trim(),
      amount: parsePositiveAmount(purchaseForm.amount),
      date: purchaseForm.date,
      notes: purchaseForm.notes.trim(),
    });
    // Preserve selected category when adding multiple items under the same category
    setPurchaseForm({
      ...createEmptyPurchase(),
      category: isEditing ? '' : purchaseForm.category.trim(),
    });
    setEditingTarget(null);
    setErrors({});
    window.setTimeout(() => {
      submittingRef.current = false;
    }, 300);
  };

  const handleOtherSubmit = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {
      category: validateRequiredText(otherForm.category, 'Expense Category Name'),
      description: validateRequiredText(otherForm.description, 'Expense Name / Description'),
      amount: validatePositiveAmount(otherForm.amount, 'Amount'),
      date: validateRequiredText(otherForm.date, 'Date'),
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    submittingRef.current = true;
    const isEditing = editingTarget?.type === 'otherExpense';
    onSaveOtherExpense({
      id: isEditing ? editingTarget.id : undefined,
      category: otherForm.category.trim(),
      description: otherForm.description.trim(),
      amount: parsePositiveAmount(otherForm.amount),
      date: otherForm.date,
      notes: otherForm.notes.trim(),
    });
    setOtherForm(createEmptyOtherExpense());
    setEditingTarget(null);
    setErrors({});
    window.setTimeout(() => {
      submittingRef.current = false;
    }, 300);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.recordType === 'purchase') {
      onDeletePurchase(deleteTarget.id);
    } else {
      onDeleteOtherExpense(deleteTarget.id);
    }
    if (editingTarget?.id === deleteTarget.id) {
      resetForms();
    }
    setDeleteTarget(null);
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    typeFilter !== 'All' ||
    subCategoryFilter !== 'All' ||
    Boolean(fromDate) ||
    Boolean(toDate);

  return (
    <div className="page-stack">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">
              {editingTarget
                ? `Edit ${expenseType}`
                : 'Add Expense Entry'}
            </h2>
            <p className="card__subtitle">
              Purchases track materials and equipment separately from Inventory products and Sales.
            </p>
          </div>
          {editingTarget && <span className="badge badge--amber">Editing Mode</span>}
        </div>

        <div className="category-picker">
          <FormField label="Expense Category" htmlFor="expense-type-select" required>
            <select
              id="expense-type-select"
              className="input input--prominent"
              value={expenseType}
              onChange={(e) => handleTypeChange(e.target.value)}
            >
              <option value="Purchase">Purchase</option>
              <option value="Other Expense">Other Expense</option>
            </select>
          </FormField>
        </div>

        {expenseType === 'Purchase' ? (
          <form onSubmit={handlePurchaseSubmit} className="form-grid" noValidate>
            <CategorySelector
              id="pur-category"
              label="Purchase Category Name"
              categories={allPurchaseCategories}
              value={purchaseForm.category}
              onChange={(val) => {
                setPurchaseForm((prev) => ({ ...prev, category: val }));
                if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
              }}
              onCreateCategory={onAddPurchaseCategory}
              error={errors.category}
              placeholder="Select purchase category"
              newCategoryPlaceholder="e.g., Glass & Backing"
            />

            <FormField
              label="Purchase Item Name"
              htmlFor="pur-item"
              required
              error={errors.itemName}
            >
              <input
                id="pur-item"
                type="text"
                className={`input ${errors.itemName ? 'input--error' : ''}`}
                placeholder="e.g., 12 × 14"
                value={purchaseForm.itemName}
                onChange={(e) => {
                  setPurchaseForm((prev) => ({ ...prev, itemName: e.target.value }));
                  if (errors.itemName) setErrors((prev) => ({ ...prev, itemName: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Amount (₹)"
              htmlFor="pur-amount"
              required
              error={errors.amount}
            >
              <input
                id="pur-amount"
                type="number"
                min="0"
                step="any"
                className={`input ${errors.amount ? 'input--error' : ''}`}
                placeholder="e.g., 1000"
                value={purchaseForm.amount}
                onChange={(e) => {
                  setPurchaseForm((prev) => ({ ...prev, amount: e.target.value }));
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Date"
              htmlFor="pur-date"
              required
              error={errors.date}
            >
              <input
                id="pur-date"
                type="date"
                className={`input ${errors.date ? 'input--error' : ''}`}
                value={purchaseForm.date}
                onChange={(e) => {
                  setPurchaseForm((prev) => ({ ...prev, date: e.target.value }));
                  if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Optional Notes"
              htmlFor="pur-notes"
              className="form-grid__full"
            >
              <input
                id="pur-notes"
                type="text"
                className="input"
                placeholder="Supplier details, quantity notes, etc."
                value={purchaseForm.notes}
                onChange={(e) =>
                  setPurchaseForm((prev) => ({ ...prev, notes: e.target.value }))
                }
              />
            </FormField>

            <p className="info-note form-grid__full">
              Purchase records are for expense tracking and history only. They do not create inventory products or affect sales income.
            </p>

            <div className="form-actions form-grid__full">
              <button type="button" className="btn btn--outline" onClick={resetForms}>
                <FiX aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button type="submit" className="btn btn--navy">
                {editingTarget?.type === 'purchase' ? (
                  <FiSave aria-hidden="true" />
                ) : (
                  <FiPlus aria-hidden="true" />
                )}
                <span>
                  {editingTarget?.type === 'purchase'
                    ? 'Update Purchase'
                    : 'Save Purchase'}
                </span>
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleOtherSubmit} className="form-grid" noValidate>
            <CategorySelector
              id="oth-exp-category"
              label="Expense Category Name"
              categories={allOtherCategories}
              value={otherForm.category}
              onChange={(val) => {
                setOtherForm((prev) => ({ ...prev, category: val }));
                if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
              }}
              onCreateCategory={onAddOtherExpenseCategory}
              error={errors.category}
              placeholder="Select expense category"
              newCategoryPlaceholder="e.g., Shop Rent"
            />

            <FormField
              label="Expense Name / Description"
              htmlFor="oth-exp-desc"
              required
              error={errors.description}
            >
              <input
                id="oth-exp-desc"
                type="text"
                className={`input ${errors.description ? 'input--error' : ''}`}
                placeholder="e.g., Morning Tea, Electricity Bill"
                value={otherForm.description}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, description: e.target.value }));
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: '' }));
                  }
                }}
              />
            </FormField>

            <FormField
              label="Amount (₹)"
              htmlFor="oth-exp-amount"
              required
              error={errors.amount}
            >
              <input
                id="oth-exp-amount"
                type="number"
                min="0"
                step="any"
                className={`input ${errors.amount ? 'input--error' : ''}`}
                placeholder="e.g., 250"
                value={otherForm.amount}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, amount: e.target.value }));
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Date"
              htmlFor="oth-exp-date"
              required
              error={errors.date}
            >
              <input
                id="oth-exp-date"
                type="date"
                className={`input ${errors.date ? 'input--error' : ''}`}
                value={otherForm.date}
                onChange={(e) => {
                  setOtherForm((prev) => ({ ...prev, date: e.target.value }));
                  if (errors.date) setErrors((prev) => ({ ...prev, date: '' }));
                }}
              />
            </FormField>

            <FormField
              label="Optional Notes"
              htmlFor="oth-exp-notes"
              className="form-grid__full"
            >
              <input
                id="oth-exp-notes"
                type="text"
                className="input"
                placeholder="Add any extra note (optional)"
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
              <button type="submit" className="btn btn--navy">
                {editingTarget?.type === 'otherExpense' ? (
                  <FiSave aria-hidden="true" />
                ) : (
                  <FiPlus aria-hidden="true" />
                )}
                <span>
                  {editingTarget?.type === 'otherExpense'
                    ? 'Update Expense'
                    : 'Save Expense'}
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
              Expense History ({combinedHistory.length})
            </h2>
            <p className="card__subtitle">
              Purchases and operating expenses sorted by most recent first
            </p>
          </div>
          <div className="total-pill total-pill--rose">
            Total Shown: <strong>{formatINR(filteredTotal)}</strong>
          </div>
        </div>

        <div className="filter-bar filter-bar--wrap">
          <div className="search-input">
            <FiSearch className="search-input__icon" aria-hidden="true" />
            <input
              type="text"
              className="input input--with-icon"
              placeholder="Search item, category, or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search expenses"
            />
          </div>

          <select
            className="input filter-bar__select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setSubCategoryFilter('All');
            }}
            aria-label="Filter by expense type"
          >
            <option value="All">All Types</option>
            <option value="Purchase">Purchase</option>
            <option value="Other Expense">Other Expense</option>
          </select>

          <select
            className="input filter-bar__select"
            value={subCategoryFilter}
            onChange={(e) => setSubCategoryFilter(e.target.value)}
            aria-label="Filter by sub-category"
          >
            <option value="All">All Sub-Categories</option>
            {filterSubCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="filter-bar__date-range">
            <div className="filter-bar__date-field">
              <label className="filter-bar__date-label" htmlFor="expense-history-from-date">
                From Date
              </label>
              <input
                id="expense-history-from-date"
                type="date"
                className="input filter-bar__date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="filter-bar__date-field">
              <label className="filter-bar__date-label" htmlFor="expense-history-to-date">
                To Date
              </label>
              <input
                id="expense-history-to-date"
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
                setSubCategoryFilter('All');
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
              key: 'category',
              label: 'Category',
              render: (row) => (
                <div className="cell-stack">
                  <span
                    className={`badge ${
                      row.recordType === 'purchase' ? 'badge--amber' : 'badge--rose'
                    }`}
                  >
                    {row.mainCategory}
                  </span>
                  <span className="cell-sub">{row.category}</span>
                </div>
              ),
            },
            {
              key: 'displayTitle',
              label: 'Item / Description',
              render: (row) => (
                <div className="cell-stack">
                  <strong className="text-navy">{row.displayTitle}</strong>
                  {row.notes && <span className="cell-sub">{row.notes}</span>}
                </div>
              ),
            },
            {
              key: 'amount',
              label: 'Amount',
              align: 'right',
              render: (row) => (
                <strong className="text-rose">{formatINR(row.amount)}</strong>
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
                    title="Edit expense"
                    aria-label={`Edit ${row.displayTitle}`}
                    onClick={() => startEdit(row)}
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--danger-text"
                    title="Delete expense"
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
          emptyTitle="No expense records found"
          emptyDescription={
            purchases.length === 0 && otherExpenses.length === 0
              ? 'Record your first Purchase or Other Expense using the form above.'
              : 'No expenses match your current filters.'
          }
        />
      </section>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Expense"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.displayTitle}" (${formatINR(deleteTarget.amount)})? Dashboard totals will recalculate automatically.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
