export function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) return isoDate;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dateObj);
}

export function compareRecordsDesc(a, b) {
  const dateA = a?.date || '';
  const dateB = b?.date || '';
  if (dateA !== dateB) {
    return dateB.localeCompare(dateA);
  }
  const timeA = a?.createdAt || 0;
  const timeB = b?.createdAt || 0;
  return timeB - timeA;
}

export function matchesDateRange(recordDate, fromDate, toDate) {
  if (!recordDate) return !fromDate && !toDate;
  if (fromDate && recordDate < fromDate) return false;
  if (toDate && recordDate > toDate) return false;
  return true;
}
