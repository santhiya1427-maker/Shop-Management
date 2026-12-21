import { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import TransactionDetailsModal from './components/TransactionDetailsModal';
import BillTemplate from './components/BillTemplate';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Income from './pages/Income';
import Expense from './pages/Expense';
import Inventory from './pages/Inventory';
import { SHOP_CONFIG } from './config';
import {
  addCategoryIfMissing,
  createSampleData,
  loadAppData,
  saveAppData,
} from './utils/storage';
import { createId, formatBillNumber } from './utils/id';
import { useAuth } from './auth/AuthContext';
import Login from './components/Login';

const SECTION_PAGE_META = {
  dashboard: {
    title: 'Dashboard',
    subtitle: `Overview of ${SHOP_CONFIG.name} performance`,
  },
  income: {
    title: 'Income',
    subtitle: 'Manage customer sales, billing, and other income',
  },
  expense: {
    title: 'Expense',
    subtitle: 'Track shop purchases and operating expenses',
  },
  inventory: {
    title: 'Inventory',
    subtitle: 'Manage frame products and catalogue pricing',
  },
};

export default function App() {
  const { session, login, logout } = useAuth();
  const [data, setData] = useState(() => loadAppData());
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewedRecord, setViewedRecord] = useState(null);
  const [pendingIncomeEdit, setPendingIncomeEdit] = useState(null);
  const [pendingExpenseEdit, setPendingExpenseEdit] = useState(null);
  const [printJob, setPrintJob] = useState(null);
  const [toast, setToast] = useState(null);
  const [authNotice, setAuthNotice] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!printJob) return;
    const rafId = window.requestAnimationFrame(() => {
      window.print();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [printJob]);

  const handlePrintBill = useCallback((bill) => {
    setPrintJob({ bill, key: Date.now() });
  }, []);

  const handleNavigate = (section) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (username, password) => {
    const result = login(username, password);
    if (result.success) {
      setActiveSection('dashboard');
      setSidebarOpen(false);
      setAuthNotice('');
    }
    return result;
  };

  const handleLogout = () => {
    const result = logout();
    setActiveSection('dashboard');
    setSidebarOpen(false);
    setAuthNotice(result.success ? '' : result.error);
  };

  const handleLoadSampleData = () => {
    setData(createSampleData());
    showToast('Sample Frame Shop data loaded. You can edit or delete any record.');
  };

  // --- Category Management ---
  const addCategory = (group, name) => {
    setData((prev) => ({
      ...prev,
      categories: {
        ...prev.categories,
        [group]: addCategoryIfMissing(prev.categories[group], name),
      },
    }));
    showToast(`Category "${name}" added.`);
  };

  // --- Inventory CRUD ---
  const handleSaveProduct = (product) => {
    if (product.id) {
      setData((prev) => ({
        ...prev,
        inventory: prev.inventory.map((item) =>
          item.id === product.id ? { ...item, ...product } : item
        ),
        categories: {
          ...prev.categories,
          inventory: addCategoryIfMissing(prev.categories.inventory, product.category),
        },
      }));
      showToast(`Product "${product.name}" updated.`);
    } else {
      const newProduct = {
        ...product,
        id: createId('inv'),
        createdAt: Date.now(),
      };
      setData((prev) => ({
        ...prev,
        inventory: [newProduct, ...prev.inventory],
        categories: {
          ...prev.categories,
          inventory: addCategoryIfMissing(prev.categories.inventory, product.category),
        },
      }));
      showToast(`Product "${product.name}" added to Inventory.`);
    }
  };

  const handleDeleteProduct = (id) => {
    setData((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((item) => item.id !== id),
    }));
    showToast('Product removed from Inventory.');
  };

  // --- Sales CRUD ---
  const handleSaveSale = (sale) => {
    let savedRecord;
    if (sale.id) {
      savedRecord = { ...sale };
      setData((prev) => ({
        ...prev,
        sales: prev.sales.map((item) =>
          item.id === sale.id ? { ...item, ...sale } : item
        ),
      }));
      showToast(`Sale bill ${sale.billNumber} updated.`);
    } else {
      const assignedBillNumber =
        sale.billNumber || formatBillNumber(SHOP_CONFIG.billPrefix, data.billSequence);
      savedRecord = {
        ...sale,
        id: createId('sale'),
        billNumber: assignedBillNumber,
        createdAt: Date.now(),
      };
      setData((prev) => ({
        ...prev,
        sales: [savedRecord, ...prev.sales],
        billSequence: prev.billSequence + 1,
      }));
      showToast(`Sale bill ${assignedBillNumber} saved successfully.`);
    }
    return savedRecord;
  };

  const handleDeleteSale = (id) => {
    setData((prev) => ({
      ...prev,
      sales: prev.sales.filter((item) => item.id !== id),
    }));
    showToast('Sale bill deleted.');
  };

  // --- Other Income CRUD ---
  const handleSaveOtherIncome = (income) => {
    if (income.id) {
      setData((prev) => ({
        ...prev,
        otherIncomes: prev.otherIncomes.map((item) =>
          item.id === income.id ? { ...item, ...income } : item
        ),
      }));
      showToast(`Income "${income.name}" updated.`);
    } else {
      const newIncome = {
        ...income,
        id: createId('inc'),
        createdAt: Date.now(),
      };
      setData((prev) => ({
        ...prev,
        otherIncomes: [newIncome, ...prev.otherIncomes],
      }));
      showToast(`Income "${income.name}" saved.`);
    }
  };

  const handleDeleteOtherIncome = (id) => {
    setData((prev) => ({
      ...prev,
      otherIncomes: prev.otherIncomes.filter((item) => item.id !== id),
    }));
    showToast('Other income entry deleted.');
  };

  // --- Purchase Expense CRUD ---
  const handleSavePurchase = (purchase) => {
    if (purchase.id) {
      setData((prev) => ({
        ...prev,
        purchases: prev.purchases.map((item) =>
          item.id === purchase.id ? { ...item, ...purchase } : item
        ),
        categories: {
          ...prev.categories,
          purchase: addCategoryIfMissing(prev.categories.purchase, purchase.category),
        },
      }));
      showToast(`Purchase "${purchase.itemName}" updated.`);
    } else {
      const newPurchase = {
        ...purchase,
        id: createId('pur'),
        createdAt: Date.now(),
      };
      setData((prev) => ({
        ...prev,
        purchases: [newPurchase, ...prev.purchases],
        categories: {
          ...prev.categories,
          purchase: addCategoryIfMissing(prev.categories.purchase, purchase.category),
        },
      }));
      showToast(`Purchase "${purchase.itemName}" saved to expenses.`);
    }
  };

  const handleDeletePurchase = (id) => {
    setData((prev) => ({
      ...prev,
      purchases: prev.purchases.filter((item) => item.id !== id),
    }));
    showToast('Purchase record deleted.');
  };

  // --- Other Expense CRUD ---
  const handleSaveOtherExpense = (expense) => {
    if (expense.id) {
      setData((prev) => ({
        ...prev,
        otherExpenses: prev.otherExpenses.map((item) =>
          item.id === expense.id ? { ...item, ...expense } : item
        ),
        categories: {
          ...prev.categories,
          otherExpense: addCategoryIfMissing(
            prev.categories.otherExpense,
            expense.category
          ),
        },
      }));
      showToast(`Expense "${expense.description}" updated.`);
    } else {
      const newExpense = {
        ...expense,
        id: createId('exp'),
        createdAt: Date.now(),
      };
      setData((prev) => ({
        ...prev,
        otherExpenses: [newExpense, ...prev.otherExpenses],
        categories: {
          ...prev.categories,
          otherExpense: addCategoryIfMissing(
            prev.categories.otherExpense,
            expense.category
          ),
        },
      }));
      showToast(`Expense "${expense.description}" saved.`);
    }
  };

  const handleDeleteOtherExpense = (id) => {
    setData((prev) => ({
      ...prev,
      otherExpenses: prev.otherExpenses.filter((item) => item.id !== id),
    }));
    showToast('Expense record deleted.');
  };

  const handleEditFromModal = (record) => {
    if (record.recordType === 'sale' || record.recordType === 'otherIncome') {
      setPendingIncomeEdit(record);
      setActiveSection('income');
    } else if (
      record.recordType === 'purchase' ||
      record.recordType === 'otherExpense'
    ) {
      setPendingExpenseEdit(record);
      setActiveSection('expense');
    }
  };

  const clearPendingIncomeEdit = useCallback(() => setPendingIncomeEdit(null), []);
  const clearPendingExpenseEdit = useCallback(() => setPendingExpenseEdit(null), []);

  if (!session) {
    return <Login onLogin={handleLogin} notice={authNotice} />;
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main no-print">
        <Navbar
          activeSection={activeSection}
          onOpenSidebar={() => setSidebarOpen(true)}
          onProfileAction={(message) => showToast(message)}
          onLogout={handleLogout}
        />

        <main className="app-content">
          {(() => {
            const pageMeta = SECTION_PAGE_META[activeSection] || SECTION_PAGE_META.dashboard;
            return (
              <div className="page-heading">
                <div>
                  <h2 className="page-heading__title">{pageMeta.title}</h2>
                  <p className="page-heading__subtitle">{pageMeta.subtitle}</p>
                </div>
              </div>
            );
          })()}
          {activeSection === 'dashboard' && (
            <Dashboard
              data={data}
              onNavigate={handleNavigate}
              onLoadSampleData={handleLoadSampleData}
              onViewRecord={setViewedRecord}
              onPrintBill={handlePrintBill}
            />
          )}

          {activeSection === 'income' && (
            <Income
              sales={data.sales}
              otherIncomes={data.otherIncomes}
              inventory={data.inventory}
              nextBillSequence={data.billSequence}
              onSaveSale={handleSaveSale}
              onDeleteSale={handleDeleteSale}
              onSaveOtherIncome={handleSaveOtherIncome}
              onDeleteOtherIncome={handleDeleteOtherIncome}
              onViewRecord={setViewedRecord}
              onPrintBill={handlePrintBill}
              onNavigateToInventory={() => handleNavigate('inventory')}
              pendingEdit={pendingIncomeEdit}
              onClearPendingEdit={clearPendingIncomeEdit}
              showToast={showToast}
            />
          )}

          {activeSection === 'expense' && (
            <Expense
              purchases={data.purchases}
              otherExpenses={data.otherExpenses}
              purchaseCategories={data.categories.purchase}
              otherExpenseCategories={data.categories.otherExpense}
              onAddPurchaseCategory={(cat) => addCategory('purchase', cat)}
              onAddOtherExpenseCategory={(cat) => addCategory('otherExpense', cat)}
              onSavePurchase={handleSavePurchase}
              onDeletePurchase={handleDeletePurchase}
              onSaveOtherExpense={handleSaveOtherExpense}
              onDeleteOtherExpense={handleDeleteOtherExpense}
              onViewRecord={setViewedRecord}
              pendingEdit={pendingExpenseEdit}
              onClearPendingEdit={clearPendingExpenseEdit}
              showToast={showToast}
            />
          )}

          {activeSection === 'inventory' && (
            <Inventory
              products={data.inventory}
              categories={data.categories.inventory}
              onAddCategory={(cat) => addCategory('inventory', cat)}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              showToast={showToast}
            />
          )}
        </main>
      </div>

      <TransactionDetailsModal
        record={viewedRecord}
        onClose={() => setViewedRecord(null)}
        onEdit={handleEditFromModal}
        onPrintBill={handlePrintBill}
      />

      <BillTemplate bill={printJob?.bill || null} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
