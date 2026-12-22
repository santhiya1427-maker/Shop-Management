import { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ShopFooter from './components/ShopFooter';
import HelpSupportModal from './components/HelpSupportModal';
import TransactionDetailsModal from './components/TransactionDetailsModal';
import BillTemplate from './components/BillTemplate';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Income from './pages/Income';
import Expense from './pages/Expense';
import Inventory from './pages/Inventory';
import Profile from './pages/Profile';
import AccountSettings from './pages/AccountSettings';
import { SHOP_CONFIG } from './config';
import {
  addCategoryIfMissing,
  createSampleData,
  loadAppData,
  loadPreferences,
  loadShopProfile,
  saveAppData,
  savePreferences,
  saveShopProfile,
} from './utils/storage';
import { createId, formatBillNumber } from './utils/id';
import { useAuth } from './auth/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import BrandMark from './components/BrandMark';
import BrandWordmark from './components/BrandWordmark';

const normalizePath = (pathname) => {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
};

const SETTINGS_TAB_PATHS = {
  shop: '/settings/shop',
  security: '/settings/security',
  preferences: '/settings/preferences',
};

const getSettingsTabFromPath = (path) => {
  if (path === '/settings/security') return 'security';
  if (path === '/settings/preferences') return 'preferences';
  return 'shop';
};

const getSectionFromPath = (path) => {
  if (path === '/profile') return 'profile';
  if (
    path === '/settings' ||
    path === '/settings/shop' ||
    path === '/settings/security' ||
    path === '/settings/preferences'
  ) {
    return 'settings';
  }
  return null;
};

const buildSectionPageMeta = (shopName, settingsTab = 'shop') => {
  const settingsMeta = {
    shop: {
      title: 'Shop Details',
      subtitle: 'Manage shop details shown in the footer, bills, and WhatsApp summaries',
    },
    security: {
      title: 'Security',
      subtitle: 'Manage your login password, reset email, and account session',
    },
    preferences: {
      title: 'Account Preferences',
      subtitle: 'Customize default form types and table display for your daily workflow',
    },
  };

  return {
    dashboard: {
      title: 'Dashboard',
      subtitle: `Overview of ${shopName} performance`,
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
    profile: {
      title: 'My Profile',
      subtitle: 'View and manage your personal account information',
    },
    settings: settingsMeta[settingsTab] || settingsMeta.shop,
  };
};

export default function App() {
  const {
    user,
    loading,
    login,
    register,
    updateUserProfile,
    changePassword,
    resetPassword,
    logout,
  } = useAuth();
  const [data, setData] = useState(() => loadAppData());
  const [shopProfile, setShopProfile] = useState(() => loadShopProfile());
  const [preferences, setPreferences] = useState(() => loadPreferences());
  const [routePath, setRoutePath] = useState(() => normalizePath(window.location.pathname));
  const [activeSection, setActiveSection] = useState(
    () => getSectionFromPath(normalizePath(window.location.pathname)) || 'dashboard'
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [viewedRecord, setViewedRecord] = useState(null);
  const [pendingIncomeEdit, setPendingIncomeEdit] = useState(null);
  const [pendingExpenseEdit, setPendingExpenseEdit] = useState(null);
  const [printJob, setPrintJob] = useState(null);
  const [toast, setToast] = useState(null);
  const [authNotice, setAuthNotice] = useState('');
  const [loginSuccessNotice, setLoginSuccessNotice] = useState('');
  const [prefillEmail, setPrefillEmail] = useState('');
  const toastTimerRef = useRef(null);

  const navigatePath = useCallback((nextPath, { replace = false } = {}) => {
    const normalized = normalizePath(nextPath);
    if (window.location.pathname !== normalized) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', normalized);
    }
    setRoutePath(normalized);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const next = normalizePath(window.location.pathname);
      setRoutePath(next);
      const sectionFromPath = getSectionFromPath(next);
      if (sectionFromPath) {
        setActiveSection(sectionFromPath);
      } else if (next === '/') {
        setActiveSection('dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!user && routePath !== '/login' && routePath !== '/register') {
      navigatePath('/login', { replace: true });
    } else if (user && (routePath === '/login' || routePath === '/register')) {
      navigatePath('/', { replace: true });
    } else if (user) {
      const sectionFromPath = getSectionFromPath(routePath);
      if (sectionFromPath) {
        setActiveSection(sectionFromPath);
      }
    }
  }, [loading, user, routePath, navigatePath]);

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
    const saved = saveAppData(data);
    if (!saved) {
      showToast(
        'Could not save changes to browser storage. Free up storage space and try again.',
        'error'
      );
    }
  }, [data, showToast]);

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
    if (section !== 'settings' && section !== 'profile' && routePath !== '/') {
      navigatePath('/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenProfile = () => {
    setActiveSection('profile');
    setSidebarOpen(false);
    navigatePath('/profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSettings = (tab) => {
    const resolvedTab = Object.prototype.hasOwnProperty.call(SETTINGS_TAB_PATHS, tab)
      ? tab
      : 'shop';
    setActiveSection('settings');
    setSidebarOpen(false);
    navigatePath(SETTINGS_TAB_PATHS[resolvedTab]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveShopProfile = (nextProfile) => {
    const saved = saveShopProfile(nextProfile);
    if (saved) setShopProfile(nextProfile);
    return saved;
  };

  const handleSavePreferences = (nextPreferences) => {
    const saved = savePreferences(nextPreferences);
    if (saved) setPreferences(nextPreferences);
    return saved;
  };

  const handleLogin = async (email, password) => {
    const result = await login(email, password);
    if (result.success) {
      setActiveSection('dashboard');
      setSidebarOpen(false);
      setAuthNotice('');
      setLoginSuccessNotice('');
      setPrefillEmail('');
      navigatePath('/', { replace: true });
      window.scrollTo({ top: 0 });
    }
    return result;
  };

  const handleRegistered = (registeredEmail) => {
    setAuthNotice('');
    setPrefillEmail(registeredEmail);
    setLoginSuccessNotice('Account created successfully! Please sign in to continue.');
    navigatePath('/login', { replace: true });
    window.scrollTo({ top: 0 });
  };

  const handleLogout = async () => {
    const result = await logout();
    setActiveSection('dashboard');
    setSidebarOpen(false);
    setHelpOpen(false);
    setLoginSuccessNotice('');
    setPrefillEmail('');
    setAuthNotice(result.success ? '' : result.error);
    if (result.success) {
      navigatePath('/login', { replace: true });
      window.scrollTo({ top: 0 });
    }
  };

  const handleLoadSampleData = () => {
    setData(createSampleData());
    showToast(`Sample ${shopProfile.name} data loaded. You can edit or delete any record.`);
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

  if (loading) {
    return (
      <main className="login-page" aria-busy="true" aria-live="polite">
        <div className="auth-loading">
          <BrandMark size="auth" />
          <p className="auth-loading__name"><BrandWordmark tone="light" /></p>
          <p className="auth-loading__text">Checking your session...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    if (routePath === '/register') {
      return (
        <Register
          onRegister={register}
          onNavigateLogin={() => {
            setAuthNotice('');
            setLoginSuccessNotice('');
            navigatePath('/login');
            window.scrollTo({ top: 0 });
          }}
          onRegistered={handleRegistered}
        />
      );
    }

    return (
      <Login
        onLogin={handleLogin}
        onResetPassword={resetPassword}
        onNavigateRegister={() => {
          setAuthNotice('');
          setLoginSuccessNotice('');
          navigatePath('/register');
          window.scrollTo({ top: 0 });
        }}
        notice={authNotice}
        successNotice={loginSuccessNotice}
        prefillEmail={prefillEmail}
      />
    );
  }

  const activeSettingsTab = getSettingsTabFromPath(routePath);
  const sectionPageMeta = buildSectionPageMeta(shopProfile.name, activeSettingsTab);

  return (
    <div className={`app-shell ${preferences.compactTables ? 'app-shell--compact-tables' : ''}`}>
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="app-main no-print">
        <Navbar
          user={user}
          onOpenSidebar={() => setSidebarOpen(true)}
          onNavigate={handleNavigate}
          onOpenProfile={handleOpenProfile}
          onOpenSettings={handleOpenSettings}
          onOpenHelp={() => setHelpOpen(true)}
          onLogout={handleLogout}
        />

        <main className="app-content">
          {(() => {
            const pageMeta = sectionPageMeta[activeSection] || sectionPageMeta.dashboard;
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
              shopProfile={shopProfile}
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
              shopProfile={shopProfile}
              defaultIncomeType={preferences.defaultIncomeType}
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
              defaultExpenseType={preferences.defaultExpenseType}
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

          {activeSection === 'profile' && (
            <Profile
              user={user}
              onUpdateProfile={updateUserProfile}
              onOpenAccountSettings={handleOpenSettings}
              showToast={showToast}
            />
          )}

          {activeSection === 'settings' && (
            <AccountSettings
              activeTab={activeSettingsTab}
              user={user}
              shopProfile={shopProfile}
              onSaveShopProfile={handleSaveShopProfile}
              preferences={preferences}
              onSavePreferences={handleSavePreferences}
              onChangePassword={changePassword}
              onResetPassword={resetPassword}
              onBackToProfile={handleOpenProfile}
              onLogout={handleLogout}
              showToast={showToast}
            />
          )}
        </main>

        <ShopFooter shopProfile={shopProfile} />
      </div>

      <TransactionDetailsModal
        record={viewedRecord}
        shopProfile={shopProfile}
        onClose={() => setViewedRecord(null)}
        onEdit={handleEditFromModal}
        onPrintBill={handlePrintBill}
      />

      <HelpSupportModal
        isOpen={helpOpen}
        shopProfile={shopProfile}
        onClose={() => setHelpOpen(false)}
      />

      <BillTemplate bill={printJob?.bill || null} shopProfile={shopProfile} />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
