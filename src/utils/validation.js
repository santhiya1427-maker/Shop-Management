export function normalizeIndianPhone(rawPhone) {
  if (!rawPhone) return '';
  const digits = String(rawPhone).replace(/\D/g, '');

  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0') && /^[6-9]/.test(digits.slice(1))) {
    return `91${digits.slice(1)}`;
  }
  if (digits.length === 12 && digits.startsWith('91') && /^[6-9]/.test(digits.slice(2))) {
    return digits;
  }
  return '';
}

export function isValidIndianMobile(rawPhone) {
  return normalizeIndianPhone(rawPhone) !== '';
}

export function isValidEmail(rawEmail) {
  const value = String(rawEmail || '').trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validateCategoryName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Category name is required.';
  if (trimmed.length > 50) return 'Category name must be 50 characters or fewer.';
  return '';
}

export function validateRequiredText(value, label) {
  if (!String(value || '').trim()) return `${label} is required.`;
  return '';
}

export function validatePositiveAmount(value, label = 'Amount') {
  if (value === '' || value === null || value === undefined) {
    return `${label} is required.`;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) return `Enter a valid ${label.toLowerCase()}.`;
  if (num < 0) return `${label} cannot be negative.`;
  if (num === 0) return `${label} must be greater than ₹0.`;
  return '';
}
