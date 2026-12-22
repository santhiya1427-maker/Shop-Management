import {
  FiTrendingUp,
  FiTrendingDown,
  FiDollarSign,
  FiShoppingBag,
  FiLayers,
  FiEye,
  FiPrinter,
  FiDatabase,
  FiArrowRight,
  FiPlus,
} from 'react-icons/fi';
import SummaryCard from '../components/SummaryCard';
import DataTable from '../components/DataTable';
import { calculateDashboardSummary } from '../utils/calculations';
import { formatINR } from '../utils/currency';
import { compareRecordsDesc, formatDate } from '../utils/dates';

import { SHOP_CONFIG } from '../config';

export default function Dashboard({
  data,
  shopProfile,
  onNavigate,
  onLoadSampleData,
  onViewRecord,
  onPrintBill,
}) {
  const shopName = shopProfile?.name || SHOP_CONFIG.name;
  const summary = calculateDashboardSummary(data);

  const recentIncome = [
    ...data.sales.map((sale) => ({
      ...sale,
      recordType: 'sale',
      categoryLabel: 'Sale',
      description: `${sale.customerName} — ${sale.productName}`,
      displayAmount: sale.totalAmount,
    })),
    ...data.otherIncomes.map((inc) => ({
      ...inc,
      recordType: 'otherIncome',
      categoryLabel: 'Other Income',
      description: inc.name,
      displayAmount: inc.amount,
    })),
  ]
    .sort(compareRecordsDesc)
    .slice(0, 5);

  const recentExpenses = [
    ...data.purchases.map((pur) => ({
      ...pur,
      recordType: 'purchase',
      categoryLabel: `Purchase · ${pur.category}`,
      description: pur.itemName,
      displayAmount: pur.amount,
    })),
    ...data.otherExpenses.map((exp) => ({
      ...exp,
      recordType: 'otherExpense',
      categoryLabel: `Other · ${exp.category}`,
      description: exp.description,
      displayAmount: exp.amount,
    })),
  ]
    .sort(compareRecordsDesc)
    .slice(0, 5);

  const recentSales = [...data.sales]
    .sort(compareRecordsDesc)
    .slice(0, 5)
    .map((sale) => ({ ...sale, recordType: 'sale' }));

  const isEmpty =
    data.inventory.length === 0 &&
    data.sales.length === 0 &&
    data.otherIncomes.length === 0 &&
    data.purchases.length === 0 &&
    data.otherExpenses.length === 0;

  return (
    <div className="page-stack">
      {isEmpty && (
        <section className="welcome-banner">
          <div>
            <h2 className="welcome-banner__title">Welcome to your {shopName} dashboard</h2>
            <p className="welcome-banner__text">
              Start by adding your frame products in Inventory, then record customer sales, other income, purchases, and expenses. All totals update automatically.
            </p>
          </div>
          <div className="welcome-banner__actions">
            <button
              type="button"
              className="btn btn--teal"
              onClick={() => onNavigate('inventory')}
            >
              <FiPlus aria-hidden="true" />
              <span>Add First Product</span>
            </button>
            <button
              type="button"
              className="btn btn--outline"
              onClick={onLoadSampleData}
            >
              <FiDatabase aria-hidden="true" />
              <span>Load Sample Data</span>
            </button>
          </div>
        </section>
      )}

      <section className="summary-grid" aria-label="Business Summary">
        <SummaryCard
          title="Total Income"
          value={formatINR(summary.totalIncome)}
          subtitle={`Sales ${formatINR(summary.salesIncome)} + Other ${formatINR(summary.otherIncomeTotal)}`}
          icon={FiTrendingUp}
          tone="teal"
        />
        <SummaryCard
          title="Total Expenses"
          value={formatINR(summary.totalExpenses)}
          subtitle={`Purchase ${formatINR(summary.purchaseTotal)} + Other ${formatINR(summary.otherExpenseTotal)}`}
          icon={FiTrendingDown}
          tone="rose"
        />
        <SummaryCard
          title="Net Profit / Balance"
          value={formatINR(summary.netBalance)}
          subtitle={summary.netBalance >= 0 ? 'Income exceeds expenses' : 'Expenses exceed income'}
          icon={FiDollarSign}
          tone={summary.netBalance >= 0 ? 'navy' : 'rose'}
        />
        <SummaryCard
          title="Total Sales"
          value={formatINR(summary.totalSales)}
          subtitle={`${summary.salesCount} saved ${summary.salesCount === 1 ? 'bill' : 'bills'}`}
          icon={FiShoppingBag}
          tone="blue"
        />
        <SummaryCard
          title="Inventory Products"
          value={String(summary.inventoryCount)}
          subtitle="Saved catalogue items"
          icon={FiLayers}
          tone="slate"
        />
      </section>

      <section className="card">
        <div className="card__header">
          <div>
            <h2 className="card__title">Recent Sales</h2>
            <p className="card__subtitle">Latest customer bills generated</p>
          </div>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => onNavigate('income')}
          >
            <span>Manage Income</span>
            <FiArrowRight aria-hidden="true" />
          </button>
        </div>
        <DataTable
          columns={[
            {
              key: 'billNumber',
              label: 'Bill No.',
              render: (row) => <strong className="text-navy">{row.billNumber}</strong>,
            },
            {
              key: 'date',
              label: 'Date',
              render: (row) => formatDate(row.date),
            },
            { key: 'customerName', label: 'Customer' },
            { key: 'productName', label: 'Product' },
            {
              key: 'totalAmount',
              label: 'Total',
              align: 'right',
              render: (row) => <strong className="text-teal">{formatINR(row.totalAmount)}</strong>,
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
                    title="View sale details"
                    aria-label={`View bill ${row.billNumber}`}
                    onClick={() => onViewRecord(row)}
                  >
                    <FiEye />
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    title="Print bill"
                    aria-label={`Print bill ${row.billNumber}`}
                    onClick={() => onPrintBill(row)}
                  >
                    <FiPrinter />
                  </button>
                </div>
              ),
            },
          ]}
          rows={recentSales}
          emptyTitle="No sales recorded yet"
          emptyDescription="Create a customer sale in the Income section to see bills here."
        />
      </section>

      <div className="dashboard-split">
        <section className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Recent Income</h2>
              <p className="card__subtitle">Sales and other income entries</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => onNavigate('income')}
            >
              <span>View All</span>
              <FiArrowRight aria-hidden="true" />
            </button>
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
                    className={`badge ${row.recordType === 'sale' ? 'badge--teal' : 'badge--navy'}`}
                  >
                    {row.categoryLabel}
                  </span>
                ),
              },
              { key: 'description', label: 'Description' },
              {
                key: 'displayAmount',
                label: 'Amount',
                align: 'right',
                render: (row) => (
                  <strong className="text-teal">{formatINR(row.displayAmount)}</strong>
                ),
              },
            ]}
            rows={recentIncome}
            emptyTitle="No income transactions"
            emptyDescription="Recent sales and other income will appear here."
          />
        </section>

        <section className="card">
          <div className="card__header">
            <div>
              <h2 className="card__title">Recent Expenses</h2>
              <p className="card__subtitle">Purchases and operating expenses</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => onNavigate('expense')}
            >
              <span>View All</span>
              <FiArrowRight aria-hidden="true" />
            </button>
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
                    className={`badge ${row.recordType === 'purchase' ? 'badge--amber' : 'badge--rose'}`}
                  >
                    {row.categoryLabel}
                  </span>
                ),
              },
              { key: 'description', label: 'Item / Description' },
              {
                key: 'displayAmount',
                label: 'Amount',
                align: 'right',
                render: (row) => (
                  <strong className="text-rose">{formatINR(row.displayAmount)}</strong>
                ),
              },
            ]}
            rows={recentExpenses}
            emptyTitle="No expense transactions"
            emptyDescription="Recent purchases and expenses will appear here."
          />
        </section>
      </div>
    </div>
  );
}
