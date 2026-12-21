export function roundCurrency(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round(num * 100) / 100;
}

export function formatINR(value) {
  const num = roundCurrency(value);
  const hasDecimals = !Number.isInteger(num);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(num);
}

export function parsePositiveAmount(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return NaN;
  return roundCurrency(num);
}
