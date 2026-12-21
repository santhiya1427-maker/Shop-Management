import { useState } from 'react';
import { FiPlus, FiX, FiCheck } from 'react-icons/fi';
import FormField from './FormField';
import { validateCategoryName } from '../utils/validation';

export default function CategorySelector({
  id,
  label,
  categories,
  value,
  onChange,
  onCreateCategory,
  required = true,
  error = '',
  placeholder = 'Select category',
  newCategoryPlaceholder = 'e.g., Wall Frames',
}) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newError, setNewError] = useState('');

  const handleSaveNew = () => {
    const err = validateCategoryName(newName);
    if (err) {
      setNewError(err);
      return;
    }
    const trimmed = newName.trim();
    const existing = categories.find(
      (cat) => cat.toLowerCase() === trimmed.toLowerCase()
    );
    const chosen = existing || trimmed;
    if (!existing) {
      onCreateCategory(trimmed);
    }
    onChange(chosen);
    setNewName('');
    setNewError('');
    setIsAdding(false);
  };

  const handleCancelNew = () => {
    setIsAdding(false);
    setNewName('');
    setNewError('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSaveNew();
    } else if (e.key === 'Escape') {
      handleCancelNew();
    }
  };

  return (
    <FormField
      label={label}
      htmlFor={id}
      required={required}
      error={error || newError}
    >
      {!isAdding ? (
        <div className="category-selector">
          <select
            id={id}
            className={`input ${error ? 'input--error' : ''}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">{placeholder}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn--outline btn--nowrap"
            onClick={() => {
              setIsAdding(true);
              setNewError('');
            }}
          >
            <FiPlus aria-hidden="true" />
            <span>New</span>
          </button>
        </div>
      ) : (
        <div className="category-selector">
          <input
            id={id}
            type="text"
            className={`input ${newError ? 'input--error' : ''}`}
            value={newName}
            onChange={(e) => {
              setNewName(e.target.value);
              if (newError) setNewError('');
            }}
            onKeyDown={handleKeyDown}
            placeholder={newCategoryPlaceholder}
            autoFocus
          />
          <button
            type="button"
            className="btn btn--teal btn--nowrap"
            onClick={handleSaveNew}
          >
            <FiCheck aria-hidden="true" />
            <span>Add</span>
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--icon"
            onClick={handleCancelNew}
            aria-label="Cancel new category"
          >
            <FiX />
          </button>
        </div>
      )}
    </FormField>
  );
}
