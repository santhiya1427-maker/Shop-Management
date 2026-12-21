import { SHOP_CONFIG } from '../config.js';
import { formatINR } from './currency.js';
import { formatDate } from './dates.js';
import { normalizeIndianPhone } from './validation.js';

export function buildBillSummaryText(bill) {
  const lines = [
    `*${SHOP_CONFIG.name}*`,
    `Bill No: ${bill.billNumber}`,
    `Date: ${formatDate(bill.date)}`,
    '--------------------------------',
    `Customer: ${bill.customerName}`,
    `Mobile: ${bill.customerMobile}`,
    '--------------------------------',
    `Product: ${bill.productName}`,
  ];

  if (bill.productNote && bill.productNote.trim()) {
    lines.push(`Details: ${bill.productNote.trim()}`);
  }

  lines.push(`Product Amount: ${formatINR(bill.productAmount)}`);

  const charges = Array.isArray(bill.additionalCharges) ? bill.additionalCharges : [];
  if (charges.length > 0) {
    lines.push('Additional Charges:');
    charges.forEach((charge) => {
      lines.push(`- ${charge.name}: ${formatINR(charge.amount)}`);
    });
  }

  lines.push('--------------------------------');
  lines.push(`*Total Amount: ${formatINR(bill.totalAmount)}*`);
  lines.push('');
  lines.push(`Thank you for shopping with ${SHOP_CONFIG.name}!`);

  return lines.join('\n');
}

export function buildWhatsAppBillUrl(bill) {
  const normalizedPhone = normalizeIndianPhone(bill.customerMobile);
  if (!normalizedPhone) {
    return { url: '', error: 'Please enter a valid 10-digit Indian mobile number.' };
  }
  const message = buildBillSummaryText(bill);
  const url = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
  return { url, error: '', normalizedPhone, message };
}
