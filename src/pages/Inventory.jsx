import { useState, useMemo, useRef } from 'react';
import { FiEdit2, FiTrash2, FiSearch, FiSave, FiX, FiPlus } from 'react-icons/fi';
import FormField from '../components/FormField';
import CategorySelector from '../components/CategorySelector';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import { formatINR, parsePositiveAmount } from '../utils/currency';
import { validatePositiveAmount, validateRequiredText } from '../utils/validation';

const INITIAL_FORM = {
  category: '',
  name: '',
  note: '',
  amount: '',
};

export default function Inventory({
  products,
  categories,
  onAddCategory,
  onSaveProduct,
  onDeleteProduct,
  showToast,
}) {
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const submittingRef = useRef(false);

  const allCategoryOptions = useMemo(() => {
    const merged = new Set(categories);
    products.forEach((p) => {
      if (p.category) merged.add(p.category);
    });
    return Array.from(merged);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...products]
      .filter((item) => {
        if (categoryFilter !== 'All' && item.category !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          (item.note || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }, [products, searchQuery, categoryFilter]);

  const resetForm = () => {
    setForm({ ...INITIAL_FORM });
    setEditingId(null);
    setErrors({});
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors = {
      category: validateRequiredText(form.category, 'Category Name'),
      name: validateRequiredText(form.name, 'Product Name'),
      amount: validatePositiveAmount(form.amount, 'Amount'),
    };

    const hasError = Object.values(nextErrors).some(Boolean);
    if (hasError) {
      setErrors(nextErrors);
      showToast('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    submittingRef.current = true;
    const payload = {
      id: editingId || undefined,
      category: form.category.trim(),
      name: form.name.trim(),
      note: form.note.trim(),
      amount: parsePositiveAmount(form.amount),
    };

    onSaveProduct(payload);
    resetForm();
    submittingRef.current = false;
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      category: product.category,
      name: product.name,
      note: product.note || '',
      amount: String(product.amount),
    });
    setErrors({});
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    onDeleteProduct(deleteTarget.id);
    if (editingId === deleteTarget.id) {
      resetForm();
    }
    setDeleteTarget(null);
  };

  return (
    <div className="page-stack">
      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">
              {editingId ? 'Edit Inventory Product' : 'Add Inventory Product'}
            </h2>
            <p className="card__subtitle">
              Products saved here populate the Sale dropdown. Creating products does not affect income or expenses.
            </p>
          </div>
          {editingId && (
            <span className="badge badge--amber">Editing Mode</span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="form-grid" noValidate>
          <CategorySelector
            id="inv-category"
            label="Category Name"
            categories={allCategoryOptions}
            value={form.category}
            onChange={(val) => handleFieldChange('category', val)}
            onCreateCategory={onAddCategory}
            error={errors.category}
            placeholder="Select category (e.g., Frame)"
            newCategoryPlaceholder="e.g., Acrylic Frame"
          />

          <FormField
            label="Product Name"
            htmlFor="inv-name"
            required
            error={errors.name}
          >
            <input
              id="inv-name"
              type="text"
              className={`input ${errors.name ? 'input--error' : ''}`}
              placeholder="e.g., Frame 12 × 14"
              value={form.name}
              onChange={(e) => handleFieldChange('name', e.target.value)}
            />
          </FormField>

          <FormField
            label="Amount (₹)"
            htmlFor="inv-amount"
            required
            error={errors.amount}
            hint="Updating this price applies only to new sales."
          >
            <input
              id="inv-amount"
              type="number"
              min="0"
              step="any"
              className={`input ${errors.amount ? 'input--error' : ''}`}
              placeholder="e.g., 1500"
              value={form.amount}
              onChange={(e) => handleFieldChange('amount', e.target.value)}
            />
          </FormField>

          <FormField
            label="Note"
            htmlFor="inv-note"
            hint="Short product description shown automatically on Sale."
          >
            <input
              id="inv-note"
              type="text"
              className="input"
              placeholder="e.g., Wooden frame, 12 × 14 inches"
              value={form.note}
              onChange={(e) => handleFieldChange('note', e.target.value)}
            />
          </FormField>

          <div className="form-actions form-grid__full">
            <button type="button" className="btn btn--outline" onClick={resetForm}>
              <FiX aria-hidden="true" />
              <span>Cancel</span>
            </button>
            <button type="submit" className="btn btn--teal">
              {editingId ? <FiSave aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
              <span>{editingId ? 'Update Product' : 'Save Product'}</span>
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Product Catalogue ({filteredProducts.length})</h2>
            <p className="card__subtitle">
              All saved frame shop products available for customer sales
            </p>
          </div>
        </div>

        <div className="filter-bar filter-bar--wrap">
          <div className="search-input">
            <FiSearch className="search-input__icon" aria-hidden="true" />
            <input
              type="text"
              className="input input--with-icon"
              placeholder="Search by product name, category, or note..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search inventory products"
            />
          </div>

          <select
            className="input filter-bar__select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {allCategoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {(searchQuery || categoryFilter !== 'All') && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
              }}
            >
              Clear Filters
            </button>
          )}
        </div>

        <DataTable
          columns={[
            {
              key: 'category',
              label: 'Category',
              render: (row) => <span className="badge badge--navy">{row.category}</span>,
            },
            {
              key: 'name',
              label: 'Product Name',
              render: (row) => <strong className="text-navy">{row.name}</strong>,
            },
            {
              key: 'note',
              label: 'Note',
              render: (row) => row.note || <span className="text-muted">—</span>,
            },
            {
              key: 'amount',
              label: 'Amount',
              align: 'right',
              render: (row) => <strong>{formatINR(row.amount)}</strong>,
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
                    title="Edit product"
                    aria-label={`Edit ${row.name}`}
                    onClick={() => handleEdit(row)}
                  >
                    <FiEdit2 />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon btn--danger-text"
                    title="Delete product"
                    aria-label={`Delete ${row.name}`}
                    onClick={() => setDeleteTarget(row)}
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ),
            },
          ]}
          rows={filteredProducts}
          emptyTitle="No inventory products found"
          emptyDescription={
            products.length === 0
              ? 'Add your first product above (for example: Frame 12 × 14 — ₹1,500).'
              : 'No products match your current search or category filter.'
          }
        />
      </section>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" from Inventory? Previously saved sales will retain their original product name and price.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
