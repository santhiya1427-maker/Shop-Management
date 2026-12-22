import { DEFAULT_CATEGORIES, SHOP_CONFIG, STORAGE_KEY } from '../config.js';
import { getTodayISO } from './dates.js';
import { createId } from './id.js';

export const SHOP_PROFILE_KEY = 'ns_memory_maker_shop_profile_v1';
export const PREFERENCES_KEY = 'ns_memory_maker_preferences_v1';

export function getDefaultShopProfile() {
  return {
    name: SHOP_CONFIG.name,
    tagline: SHOP_CONFIG.tagline,
    address: SHOP_CONFIG.address,
    phone: SHOP_CONFIG.phone,
    email: SHOP_CONFIG.email,
  };
}

export function loadShopProfile() {
  const defaults = getDefaultShopProfile();
  try {
    const raw = window.localStorage.getItem(SHOP_PROFILE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      name: String(parsed.name || '').trim() || defaults.name,
      tagline: String(parsed.tagline ?? '').trim() || defaults.tagline,
      address: String(parsed.address || '').trim() || defaults.address,
      phone: String(parsed.phone || '').trim() || defaults.phone,
      email: String(parsed.email || '').trim() || defaults.email,
    };
  } catch {
    return defaults;
  }
}

export function saveShopProfile(profile) {
  try {
    window.localStorage.setItem(SHOP_PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function getDefaultPreferences() {
  return {
    defaultIncomeType: 'Sale',
    defaultExpenseType: 'Purchase',
    compactTables: false,
  };
}

export function loadPreferences() {
  const defaults = getDefaultPreferences();
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return defaults;
    return {
      defaultIncomeType:
        parsed.defaultIncomeType === 'Other Income' ? 'Other Income' : 'Sale',
      defaultExpenseType:
        parsed.defaultExpenseType === 'Other Expense' ? 'Other Expense' : 'Purchase',
      compactTables: Boolean(parsed.compactTables),
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(preferences) {
  try {
    window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}

export function getDefaultState() {
  return {
    inventory: [],
    sales: [],
    otherIncomes: [],
    purchases: [],
    otherExpenses: [],
    categories: {
      inventory: [...DEFAULT_CATEGORIES.inventory],
      purchase: [...DEFAULT_CATEGORIES.purchase],
      otherExpense: [...DEFAULT_CATEGORIES.otherExpense],
    },
    billSequence: 1,
  };
}
function mergeUniqueStrings(defaults, existing) {
  const seen = new Set();
  const result = [];
  [...(defaults || []), ...(Array.isArray(existing) ? existing : [])].forEach((raw) => {
    const cleaned = String(raw || '').trim();
    if (!cleaned) return;
    const key = cleaned.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(cleaned);
    }
  });
  return result;
}

export function loadAppData() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return getDefaultState();

    const inventory = Array.isArray(parsed.inventory) ? parsed.inventory : [];
    const sales = Array.isArray(parsed.sales) ? parsed.sales : [];
    const otherIncomes = Array.isArray(parsed.otherIncomes) ? parsed.otherIncomes : [];
    const purchases = Array.isArray(parsed.purchases) ? parsed.purchases : [];
    const otherExpenses = Array.isArray(parsed.otherExpenses) ? parsed.otherExpenses : [];

    const maxSeqFromSales = sales.reduce((max, sale) => {
      const match = String(sale?.billNumber || '').match(/(\d+)$/);
      const num = match ? Number(match[1]) : 0;
      return Math.max(max, num);
    }, 0);

    const savedSeq = Number(parsed.billSequence);
    const billSequence = Number.isFinite(savedSeq) && savedSeq > maxSeqFromSales
      ? Math.floor(savedSeq)
      : maxSeqFromSales + 1;

    return {
      inventory,
      sales,
      otherIncomes,
      purchases,
      otherExpenses,
      categories: {
        inventory: mergeUniqueStrings(
          DEFAULT_CATEGORIES.inventory,
          parsed.categories?.inventory
        ),
        purchase: mergeUniqueStrings(
          DEFAULT_CATEGORIES.purchase,
          parsed.categories?.purchase
        ),
        otherExpense: mergeUniqueStrings(
          DEFAULT_CATEGORIES.otherExpense,
          parsed.categories?.otherExpense
        ),
      },
      billSequence,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveAppData(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function addCategoryIfMissing(categoriesList, newCategory) {
  const cleaned = String(newCategory || '').trim();
  if (!cleaned) return categoriesList;
  const exists = categoriesList.some(
    (item) => item.toLowerCase() === cleaned.toLowerCase()
  );
  if (exists) return categoriesList;
  return [...categoriesList, cleaned];
}

export function createSampleData() {
  const today = getTodayISO();
  const frame1Id = createId('inv');
  const frame2Id = createId('inv');
  const frame3Id = createId('inv');
  const now = Date.now();

  return {
    inventory: [
      {
        id: frame1Id,
        category: 'Frame',
        name: 'Frame 12 × 14',
        note: 'Wooden frame, 12 × 14 inches',
        amount: 1500,
        createdAt: now - 50000,
      },
      {
        id: frame2Id,
        category: 'Frame',
        name: 'Frame 14 × 10',
        note: 'Standard frame, 14 × 10 inches',
        amount: 1200,
        createdAt: now - 40000,
      },
      {
        id: frame3Id,
        category: 'Frame',
        name: 'Frame 16 × 20',
        note: 'Teak finish gallery frame with clear glass',
        amount: 2200,
        createdAt: now - 30000,
      },
    ],
    sales: [
      {
        id: createId('sale'),
        billNumber: 'FS-0001',
        date: today,
        customerName: 'Arun Kumar',
        customerMobile: '9876543210',
        productId: frame1Id,
        productName: 'Frame 12 × 14',
        productNote: 'Wooden frame, 12 × 14 inches',
        productAmount: 1500,
        additionalCharges: [{ id: createId('chg'), name: 'Gift Wrapping', amount: 150 }],
        totalAmount: 1650,
        createdAt: now - 20000,
      },
      {
        id: createId('sale'),
        billNumber: 'FS-0002',
        date: today,
        customerName: 'Priya Sharma',
        customerMobile: '9840123456',
        productId: frame2Id,
        productName: 'Frame 14 × 10',
        productNote: 'Standard frame, 14 × 10 inches',
        productAmount: 1200,
        additionalCharges: [],
        totalAmount: 1200,
        createdAt: now - 10000,
      },
    ],
    otherIncomes: [
      {
        id: createId('inc'),
        name: 'Service Charge',
        amount: 500,
        date: today,
        notes: 'Old frame glass replacement & alignment',
        createdAt: now - 15000,
      },
    ],
    purchases: [
      {
        id: createId('pur'),
        category: 'Frame Items',
        itemName: '12 × 14 Moulding Set',
        amount: 1000,
        date: today,
        notes: 'Bulk frame beading material',
        createdAt: now - 25000,
      },
      {
        id: createId('pur'),
        category: 'Electrical Items',
        itemName: 'Shop Light',
        amount: 650,
        date: today,
        notes: 'LED batten tube for display wall',
        createdAt: now - 18000,
      },
    ],
    otherExpenses: [
      {
        id: createId('exp'),
        category: 'Tea',
        description: 'Morning Tea',
        amount: 100,
        date: today,
        notes: 'Staff refreshments',
        createdAt: now - 12000,
      },
      {
        id: createId('exp'),
        category: 'Delivery',
        description: 'Product Delivery Charge',
        amount: 250,
        date: today,
        notes: 'Auto delivery to customer address',
        createdAt: now - 8000,
      },
    ],
    categories: {
      inventory: [...DEFAULT_CATEGORIES.inventory],
      purchase: [...DEFAULT_CATEGORIES.purchase],
      otherExpense: [...DEFAULT_CATEGORIES.otherExpense],
    },
    billSequence: 3,
  };
}
