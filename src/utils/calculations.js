import { roundCurrency } from './currency.js';

export function sumAmounts(items, selector = (item) => item.amount) {
  const total = items.reduce((sum, item) => {
    const val = Number(selector(item));
    return sum + (Number.isFinite(val) ? val : 0);
  }, 0);
  return roundCurrency(total);
}

export function calculateAdditionalChargesTotal(additionalCharges = []) {
  return sumAmounts(additionalCharges, (charge) => charge.amount);
}

export function calculateSaleTotal(productAmount, additionalCharges = []) {
  const base = Number(productAmount);
  const safeBase = Number.isFinite(base) && base >= 0 ? base : 0;
  const chargesTotal = calculateAdditionalChargesTotal(additionalCharges);
  return {
    productAmount: roundCurrency(safeBase),
    chargesTotal,
    finalTotal: roundCurrency(safeBase + chargesTotal),
  };
}

export function calculateDashboardSummary({
  sales = [],
  otherIncomes = [],
  purchases = [],
  otherExpenses = [],
  inventory = [],
}) {
  const salesIncome = sumAmounts(sales, (sale) => sale.totalAmount);
  const otherIncomeTotal = sumAmounts(otherIncomes, (item) => item.amount);
  const totalIncome = roundCurrency(salesIncome + otherIncomeTotal);

  const purchaseTotal = sumAmounts(purchases, (item) => item.amount);
  const otherExpenseTotal = sumAmounts(otherExpenses, (item) => item.amount);
  const totalExpenses = roundCurrency(purchaseTotal + otherExpenseTotal);

  const netBalance = roundCurrency(totalIncome - totalExpenses);

  return {
    salesIncome,
    otherIncomeTotal,
    totalIncome,
    purchaseTotal,
    otherExpenseTotal,
    totalExpenses,
    netBalance,
    totalSales: salesIncome,
    salesCount: sales.length,
    inventoryCount: inventory.length,
  };
}
