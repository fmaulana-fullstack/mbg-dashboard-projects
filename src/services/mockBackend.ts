import DatabaseService from './databaseService';
import { API_BASE_URL, DUMMY_MODE } from '@/lib/config';

// Ensure dummy seed data exists in localStorage.
DatabaseService.getInstance();

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type MockResult = {
  status?: number;
  data?: any;
  contentType?: string;
};

type DummyLoginAccount = {
  id: string;
  username: string;
  email: string;
  password: string;
  name: string;
  role:
    | 'superadmin'
    | 'koperasi'
    | 'dapur'
    | 'ahligizi'
    | 'akunting'
    | 'operasional'
    | 'supplier'
    | 'sekolah';
  entityId: string;
  entityName: string;
  entityType: string;
  parentEntityId?: string;
  permissions: string[];
};

const DUMMY_LOGIN_ACCOUNTS: DummyLoginAccount[] = [
  {
    id: 'user-superadmin-1',
    username: 'superadmin',
    email: 'superadmin@mbg.local',
    password: 'Dummy123!',
    name: 'Super Admin',
    role: 'superadmin',
    entityId: 'system',
    entityName: 'System',
    entityType: 'system',
    permissions: ['all'],
  },
  {
    id: 'user-koperasi-1',
    username: 'koperasi',
    email: 'koperasi@mbg.local',
    password: 'Dummy123!',
    name: 'Admin Koperasi',
    role: 'koperasi',
    entityId: 'koperasi-1',
    entityName: 'Koperasi Makan Bergizi Indonesia',
    entityType: 'koperasi',
    permissions: ['purchase', 'inventory', 'sales', 'products', 'entities'],
  },
  {
    id: 'user-dapur-1',
    username: 'dapur',
    email: 'dapur@mbg.local',
    password: 'Dummy123!',
    name: 'Manager Dapur',
    role: 'dapur',
    entityId: 'dapur-1',
    entityName: 'Dapur Jakarta Pusat',
    entityType: 'dapur',
    parentEntityId: 'koperasi-1',
    permissions: ['purchase', 'inventory', 'products'],
  },
  {
    id: 'user-ahligizi-1',
    username: 'ahligizi',
    email: 'ahligizi@mbg.local',
    password: 'Dummy123!',
    name: 'Ahli Gizi',
    role: 'ahligizi',
    entityId: 'dapur-1',
    entityName: 'Dapur Jakarta Pusat',
    entityType: 'dapur',
    parentEntityId: 'koperasi-1',
    permissions: ['products', 'inventory'],
  },
  {
    id: 'user-akunting-1',
    username: 'akunting',
    email: 'akunting@mbg.local',
    password: 'Dummy123!',
    name: 'Staff Akunting',
    role: 'akunting',
    entityId: 'koperasi-1',
    entityName: 'Koperasi Makan Bergizi Indonesia',
    entityType: 'koperasi',
    permissions: ['reports', 'financial', 'arap'],
  },
  {
    id: 'user-operasional-1',
    username: 'operasional',
    email: 'operasional@mbg.local',
    password: 'Dummy123!',
    name: 'Staff Operasional',
    role: 'operasional',
    entityId: 'koperasi-1',
    entityName: 'Koperasi Makan Bergizi Indonesia',
    entityType: 'koperasi',
    permissions: ['purchase', 'inventory', 'sales'],
  },
  {
    id: 'user-supplier-1',
    username: 'supplier',
    email: 'supplier@mbg.local',
    password: 'Dummy123!',
    name: 'Admin Supplier',
    role: 'supplier',
    entityId: 'supplier-1',
    entityName: 'PT Beras Sejahtera',
    entityType: 'supplier',
    parentEntityId: 'koperasi-1',
    permissions: ['purchase', 'delivery'],
  },
  {
    id: 'user-sekolah-1',
    username: 'sekolah',
    email: 'sekolah@mbg.local',
    password: 'Dummy123!',
    name: 'Admin Sekolah',
    role: 'sekolah',
    entityId: 'sekolah-1',
    entityName: 'SDN Jakarta Pusat 01',
    entityType: 'sekolah',
    parentEntityId: 'koperasi-1',
    permissions: ['order', 'delivery'],
  },
];

const RESOURCE_STORAGE_MAP: Record<string, string> = {
  users: 'users',
  koperasis: 'koperasi',
  dapurs: 'dapur',
  suppliers: 'supplier',
  sekolahs: 'sekolah',
  products: 'products',
  warehouses: 'warehouses',
  inventory: 'inventory',
  purchaseRequests: 'purchaseRequests',
  purchaseOrders: 'purchaseOrders',
  goodsReceiptNotes: 'goodsReceipts',
  salesOrders: 'salesOrders',
  deliveryNotes: 'deliveryNotes',
  stockMovements: 'stockMovements',
  invoices: 'invoices',
  arap: 'arap',
  customerOrders: 'customerOrders',
  invoiceReturns: 'invoiceReturns',
  settings: 'settings',
  stockTransfers: 'stockTransfers',
  assets: 'assets',
  activityLogs: 'activityLogs',
  'printer-settings': 'printerSettings',
  'printer-types': 'printerTypes',
};

const GENERIC_LIST_KEYS = new Set<string>([
  'manufacturingRecipes',
  'manufacturingMenuPlans',
  'printerQueue',
  'printerTemplates',
]);

const nowIso = () => new Date().toISOString();

const createId = (prefix = 'id'): string =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const parseJson = (value: string | null, fallback: any) => {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const getStoreArray = (key: string): any[] => {
  return parseJson(localStorage.getItem(key), []);
};

const setStoreArray = (key: string, value: any[]) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getCollection = (resource: string): any[] => {
  const mappedKey = RESOURCE_STORAGE_MAP[resource] || resource;
  return getStoreArray(mappedKey);
};

const setCollection = (resource: string, rows: any[]) => {
  const mappedKey = RESOURCE_STORAGE_MAP[resource] || resource;
  setStoreArray(mappedKey, rows);
};

const findById = (rows: any[], id: string) =>
  rows.find((row) => row?._id === id || row?.id === id) || null;

const matchesQuery = (item: any, params: URLSearchParams): boolean => {
  for (const [key, raw] of params.entries()) {
    if (key === 'page' || key === 'limit') continue;
    const value = String(raw).toLowerCase();

    if (key === 'search') {
      const haystack = JSON.stringify(item).toLowerCase();
      if (!haystack.includes(value)) return false;
      continue;
    }

    const current = item?.[key];
    if (current === undefined || current === null) continue;
    if (String(current).toLowerCase() !== value) return false;
  }
  return true;
};

const listWithQuery = (rows: any[], params: URLSearchParams): any[] => {
  let filtered = rows.filter((item) => matchesQuery(item, params));

  const page = Number(params.get('page') || 0);
  const limit = Number(params.get('limit') || 0);

  if (page > 0 && limit > 0) {
    const start = (page - 1) * limit;
    filtered = filtered.slice(start, start + limit);
  }

  return filtered;
};

const syncDummyUsers = () => {
  const users = getCollection('users');

  for (const account of DUMMY_LOGIN_ACCOUNTS) {
    const accPrefix = account.email.split('@')[0].toLowerCase();
    const idx = users.findIndex((user) => {
      const uEmail = String(user.email || '').toLowerCase();
      const uUsername = String(user.username || '').toLowerCase();
      const uPrefix = uEmail.includes('@') ? uEmail.split('@')[0] : uEmail;

      return (
        user._id === account.id ||
        user.id === account.id ||
        uEmail === account.email.toLowerCase() ||
        uUsername === account.username.toLowerCase() ||
        uPrefix === accPrefix
      );
    });

    const normalizedUser = {
      _id: account.id,
      id: account.id,
      username: account.username,
      email: account.email,
      password: account.password,
      name: account.name,
      role: account.role,
      entityId: account.entityId,
      entityName: account.entityName,
      entityType: account.entityType,
      parentEntityId: account.parentEntityId,
      permissions: account.permissions,
      isActive: true,
      createdAt: users[idx]?.createdAt || nowIso(),
      updatedAt: nowIso(),
      createdBy: users[idx]?.createdBy || 'dummy-system',
    };

    if (idx >= 0) {
      users[idx] = {
        ...users[idx],
        ...normalizedUser,
      };
    } else {
      users.push(normalizedUser);
    }
  }

  setCollection('users', users);
};

const upsertDefaults = () => {
  for (const key of Object.values(RESOURCE_STORAGE_MAP)) {
    if (!localStorage.getItem(key)) {
      setStoreArray(key, []);
    }
  }

  for (const key of GENERIC_LIST_KEYS) {
    if (!localStorage.getItem(key)) {
      setStoreArray(key, []);
    }
  }

  syncDummyUsers();
};

const makeFakeToken = (userId: string) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: userId,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
      iat: Math.floor(Date.now() / 1000),
    })
  );
  return `${header}.${payload}.dummy-signature`;
};

const getUserFromToken = (headers?: HeadersInit): any | null => {
  if (!headers) return null;

  const headerMap = new Headers(headers);
  const auth = headerMap.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return null;

  const chunks = token.split('.');
  if (chunks.length < 2) return null;

  try {
    const payload = JSON.parse(atob(chunks[1]));
    const userId = payload?.sub;
    if (!userId) return null;

    const users = getCollection('users');
    return users.find((u) => u._id === userId || u.id === userId) || null;
  } catch {
    return null;
  }
};

const normalizeUser = (user: any) => ({
  id: user._id || user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  entityId: user.entityId || 'system',
  entityName: user.entityName || 'System',
  entityType: user.entityType || user.role || 'system',
  parentEntityId: user.parentEntityId,
  isActive: user.isActive ?? true,
  permissions: user.permissions || [],
});

const getCurrentUser = (headers?: HeadersInit) => {
  const fromToken = getUserFromToken(headers);
  if (fromToken) return fromToken;

  const users = getCollection('users');
  return users[0] || null;
};

const handleAuth = (
  method: HttpMethod,
  segments: string[],
  body: any,
  headers?: HeadersInit
): MockResult | null => {
  if (segments[0] !== 'auth') return null;

  if (method === 'POST' && segments[1] === 'login') {
    const users = getCollection('users');
    const rawLookup = String(body?.email || body?.username || '').trim().toLowerCase();
    const password = String(body?.password || '').trim();

    const lookupPrefix = rawLookup.includes('@') ? rawLookup.split('@')[0] : rawLookup;

    const matchedAccount = DUMMY_LOGIN_ACCOUNTS.find((account) => {
      const accEmail = account.email.toLowerCase();
      const accUsername = account.username.toLowerCase();
      const accPrefix = accEmail.split('@')[0];

      return (
        accEmail === rawLookup ||
        accUsername === rawLookup ||
        accPrefix === lookupPrefix ||
        (lookupPrefix === 'admin' && (accUsername === 'superadmin' || accPrefix === 'superadmin')) ||
        (lookupPrefix === 'superadmin' && (accUsername === 'admin' || accPrefix === 'admin'))
      );
    });

    if (!matchedAccount) {
      return {
        status: 401,
        data: { message: 'Akun dummy tidak ditemukan. Gunakan email/username dummy yang tersedia.' },
      };
    }

    if (password !== matchedAccount.password) {
      return {
        status: 401,
        data: { message: 'Password dummy salah. Gunakan password yang ada di daftar akun dummy.' },
      };
    }

    const user =
      users.find((u) => u._id === matchedAccount.id || u.id === matchedAccount.id) ||
      matchedAccount;

    const normalizedUser = normalizeUser(user);
    const token = makeFakeToken(normalizedUser.id);

    localStorage.setItem('authToken', token);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    localStorage.setItem('mbg_token', token);
    localStorage.setItem('mbg_user', JSON.stringify(normalizedUser));

    return { data: { token, user: normalizedUser } };
  }

  if (method === 'GET' && segments[1] === 'me') {
    const user = getCurrentUser(headers);
    if (!user) {
      return { status: 401, data: { message: 'Unauthorized' } };
    }
    return { data: normalizeUser(user) };
  }

  if (method === 'POST' && segments[1] === 'refresh') {
    const user = getCurrentUser(headers);
    if (!user) return { status: 401, data: { message: 'Unauthorized' } };

    const token = makeFakeToken(user._id || user.id);
    localStorage.setItem('authToken', token);
    localStorage.setItem('mbg_token', token);
    return { data: { token } };
  }

  if (
    method === 'POST' &&
    ['change-password', 'forgot-password', 'reset-password'].includes(segments[1])
  ) {
    return { data: { success: true, message: 'Dummy auth operation completed' } };
  }

  return { status: 404, data: { message: 'Auth endpoint not found' } };
};

const handleSuperAdminStats = (): MockResult => {
  const users = getCollection('users');
  const entities = [
    ...getCollection('koperasis'),
    ...getCollection('dapurs'),
    ...getCollection('suppliers'),
    ...getCollection('sekolahs'),
  ];
  const products = getCollection('products');
  const orders = [
    ...getCollection('purchaseOrders'),
    ...getCollection('salesOrders'),
    ...getCollection('customerOrders'),
  ];

  return {
    data: {
      success: true,
      data: {
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.isActive !== false).length,
        totalEntities: entities.length,
        activeEntities: entities.filter((e) => e.isActive !== false).length,
        totalProducts: products.length,
        totalOrders: orders.length,
        entityBreakdown: {
          koperasi: getCollection('koperasis').length,
          dapur: getCollection('dapurs').length,
          supplier: getCollection('suppliers').length,
          sekolah: getCollection('sekolahs').length,
        },
      },
    },
  };
};

const handleFinancialReports = (segments: string[], params: URLSearchParams): MockResult => {
  const invoices = getCollection('invoices');
  const pos = getCollection('purchaseOrders');
  const inventory = getCollection('inventory');
  const arap = getCollection('arap');

  const revenue = invoices.reduce((sum, inv) => sum + Number(inv.total || 0), 0);
  const expenses = pos.reduce((sum, po) => sum + Number(po.total || 0), 0);
  const netProfit = revenue - expenses;

  const summary = {
    totalRevenue: revenue,
    totalExpenses: expenses,
    netProfit,
    profitMargin: revenue > 0 ? (netProfit / revenue) * 100 : 0,
    totalAssets: inventory.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.cost || 0),
      0
    ),
    totalLiabilities: arap
      .filter((i) => i.type === 'AP')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    netWorth: 0,
    cashFlow: netProfit,
    accountsReceivable: arap
      .filter((i) => i.type === 'AR')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    accountsPayable: arap
      .filter((i) => i.type === 'AP')
      .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    inventoryValue: inventory.reduce(
      (sum, item) => sum + Number(item.quantity || 0) * Number(item.cost || 0),
      0
    ),
    monthlyGrowth: 0,
  };

  summary.netWorth = summary.totalAssets - summary.totalLiabilities;

  const monthlyData = Array.from({ length: 6 }).map((_, idx) => {
    const monthDate = new Date();
    monthDate.setMonth(monthDate.getMonth() - (5 - idx));
    const label = monthDate.toLocaleString('id-ID', { month: 'short', year: 'numeric' });
    const monthRevenue = revenue / 6;
    const monthExpenses = expenses / 6;
    const monthProfit = monthRevenue - monthExpenses;

    return {
      month: label,
      revenue: monthRevenue,
      expenses: monthExpenses,
      profit: monthProfit,
      profitMargin: monthRevenue > 0 ? (monthProfit / monthRevenue) * 100 : 0,
    };
  });

  const entityRows = getCollection('sekolahs').map((school: any) => {
    const entityRevenue = revenue / Math.max(getCollection('sekolahs').length, 1);
    const entityExpense = expenses / Math.max(getCollection('sekolahs').length, 1);
    const profit = entityRevenue - entityExpense;

    return {
      entityId: school._id,
      entityName: school.name,
      entityType: 'sekolah',
      revenue: entityRevenue,
      expenses: entityExpense,
      profit,
      profitMargin: entityRevenue > 0 ? (profit / entityRevenue) * 100 : 0,
      contribution: revenue > 0 ? (entityRevenue / revenue) * 100 : 0,
    };
  });

  const fullReport = {
    summary,
    revenueBreakdown: {
      salesRevenue: revenue,
      serviceRevenue: 0,
      otherRevenue: 0,
      totalRevenue: revenue,
    },
    expenseBreakdown: {
      costOfGoodsSold: expenses * 0.7,
      operatingExpenses: expenses * 0.2,
      administrativeExpenses: expenses * 0.1,
      otherExpenses: 0,
      totalExpenses: expenses,
    },
    cashFlowAnalysis: {
      operatingCashFlow: netProfit,
      investingCashFlow: 0,
      financingCashFlow: 0,
      netCashFlow: netProfit,
      beginningCashBalance: 0,
      endingCashBalance: netProfit,
    },
    metrics: {
      currentRatio: 1.2,
      quickRatio: 1,
      debtToEquityRatio: 0.5,
      returnOnAssets: summary.totalAssets > 0 ? (netProfit / summary.totalAssets) * 100 : 0,
      returnOnEquity: summary.netWorth > 0 ? (netProfit / summary.netWorth) * 100 : 0,
      inventoryTurnover: 3,
      daysSalesOutstanding: 30,
      daysPayableOutstanding: 30,
    },
    monthlyData,
    entityData: entityRows,
    period: {
      startDate: params.get('startDate') || nowIso(),
      endDate: params.get('endDate') || nowIso(),
      type: (params.get('period') as 'monthly' | 'quarterly' | 'yearly') || 'monthly',
    },
    generatedAt: nowIso(),
  };

  const route = segments[1] || '';
  if (!route) return { data: fullReport };
  if (route === 'summary') return { data: fullReport.summary };
  if (route === 'revenue') return { data: fullReport.revenueBreakdown };
  if (route === 'expenses') return { data: fullReport.expenseBreakdown };
  if (route === 'cashflow') return { data: fullReport.cashFlowAnalysis };
  if (route === 'metrics') return { data: fullReport.metrics };
  if (route === 'monthly') return { data: fullReport.monthlyData };
  if (route === 'entities') return { data: fullReport.entityData };
  if (route === 'dashboard') {
    return {
      data: {
        summary: fullReport.summary,
        topEntities: fullReport.entityData,
        recentTrends: fullReport.monthlyData,
      },
    };
  }
  if (route === 'dashboard-optimized') {
    return {
      data: {
        summary: fullReport.summary,
        entityBreakdown: fullReport.entityData,
        monthlyTrends: fullReport.monthlyData,
        meta: {
          totalEntities: fullReport.entityData.length,
          queryTime: nowIso(),
          optimized: true,
        },
      },
    };
  }
  if (route === 'summary-optimized') {
    return { data: { ...fullReport.summary, optimized: true } };
  }
  if (route === 'export') {
    return { data: { success: true, message: 'Dummy export generated', report: fullReport } };
  }

  return { status: 404, data: { message: 'Financial report endpoint not found' } };
};

const handleManufacturing = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult => {
  const area = segments[1];

  if (area === 'categories') {
    return {
      data: {
        data: [
          { value: 'sarapan', label: 'Sarapan' },
          { value: 'makan-siang', label: 'Makan Siang' },
          { value: 'makan-malam', label: 'Makan Malam' },
          { value: 'snack', label: 'Snack' },
          { value: 'minuman', label: 'Minuman' },
        ],
      },
    };
  }

  if (area === 'plan-types') {
    return {
      data: {
        data: [
          { value: 'harian', label: 'Harian' },
          { value: 'mingguan', label: 'Mingguan' },
          { value: 'bulanan', label: 'Bulanan' },
        ],
      },
    };
  }

  if (area === 'meal-types') {
    return {
      data: {
        data: [
          { value: 'sarapan', label: 'Sarapan' },
          { value: 'makan-siang', label: 'Makan Siang' },
          { value: 'makan-malam', label: 'Makan Malam' },
          { value: 'snack', label: 'Snack' },
        ],
      },
    };
  }

  const resourceKey = area === 'recipes' ? 'manufacturingRecipes' : 'manufacturingMenuPlans';
  const rows = getStoreArray(resourceKey);

  if (segments[3] === 'generate-pr' && method === 'POST') {
    const menuPlanId = segments[2];
    return {
      data: {
        data: {
          purchaseRequest: {
            _id: createId('pr'),
            prNumber: `PR-${Date.now()}`,
            status: 'draft',
          },
          menuPlanId,
        },
      },
    };
  }

  if (method === 'GET' && segments.length === 2) {
    const data = listWithQuery(rows, params);
    return { data: { data } };
  }

  if (method === 'GET' && segments[2]) {
    const item = findById(rows, segments[2]);
    if (!item) return { status: 404, data: { message: 'Not found' } };
    return { data: { data: item } };
  }

  if (method === 'POST' && segments.length === 2) {
    const newItem = {
      ...body,
      _id: createId(area === 'recipes' ? 'recipe' : 'menu-plan'),
      createdAt: nowIso(),
      updatedAt: nowIso(),
      isActive: true,
    };
    rows.push(newItem);
    setStoreArray(resourceKey, rows);
    return { status: 201, data: { data: newItem } };
  }

  if ((method === 'PUT' || method === 'PATCH') && segments[2]) {
    const index = rows.findIndex((item) => item._id === segments[2]);
    if (index < 0) return { status: 404, data: { message: 'Not found' } };

    rows[index] = { ...rows[index], ...body, updatedAt: nowIso() };
    setStoreArray(resourceKey, rows);
    return { data: { data: rows[index] } };
  }

  if (method === 'DELETE' && segments[2]) {
    const filtered = rows.filter((item) => item._id !== segments[2]);
    setStoreArray(resourceKey, filtered);
    return { status: 204, data: {} };
  }

  return { status: 404, data: { message: 'Manufacturing endpoint not found' } };
};

const handlePrinterSettings = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult => {
  let rows = getCollection('printer-settings');

  const updateRows = (nextRows: any[]) => {
    rows = nextRows;
    setCollection('printer-settings', rows);
  };

  if (segments[1] === 'queue') {
    const queueKey = 'printerQueue';
    let queue = getStoreArray(queueKey);

    if (method === 'GET') return { data: queue };

    if (method === 'POST') {
      const job = {
        ...body,
        id: createId('print-job'),
        createdAt: nowIso(),
        status: body?.status || 'pending',
      };
      queue.push(job);
      setStoreArray(queueKey, queue);
      return { status: 201, data: job };
    }

    if (method === 'DELETE' && segments[2]) {
      queue = queue.filter((job) => job.id !== segments[2]);
      setStoreArray(queueKey, queue);
      return { status: 204, data: {} };
    }
  }

  if (segments[1] === 'test-printer' && method === 'POST') {
    return { data: { success: true } };
  }

  if (segments[1] === 'batch-print' && method === 'POST') {
    const documents = Array.isArray(body?.documents) ? body.documents : [];
    const jobs = documents.map((doc: any) => ({
      id: createId('print-job'),
      documentType: doc.documentType,
      printerName: doc.printerName,
      copies: doc.copies || 1,
      status: 'pending',
      priority: 'normal',
      createdAt: nowIso(),
    }));
    return { data: jobs };
  }

  if (segments[1] === 'printer-status' && method === 'GET') {
    return {
      data: {
        online: true,
        status: 'ready',
        paperStatus: 'ok',
        inkLevels: { black: 80 },
      },
    };
  }

  if (segments[1] === 'initialize' && segments[2] === 'current-user' && method === 'POST') {
    const setting = {
      _id: createId('printer-setting'),
      documentType: body?.documentType || 'invoice',
      printerName: 'Default Printer',
      isDefault: true,
      copies: 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    rows.push(setting);
    updateRows(rows);
    return { status: 201, data: setting };
  }

  if (segments[1] === 'initialize' && segments[2] === 'entity' && method === 'POST') {
    return { data: { created: 3, entity: body?.entityName || body?.entityId || 'entity' } };
  }

  if (segments[1] === 'export' && segments[2] === 'format' && method === 'GET') {
    return { data: { format: params.get('format') || 'json', items: rows } };
  }

  if (segments[1] === 'import-template' && method === 'POST') {
    const imported = {
      ...body,
      _id: createId('printer-setting'),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    rows.push(imported);
    updateRows(rows);
    return { status: 201, data: imported };
  }

  if (segments[1] === 'default' && method === 'GET') {
    const docType = segments[2];
    const item = rows.find((r) => r.documentType === docType && r.isDefault);
    if (!item) return { status: 404, data: { message: 'Default not found' } };
    return { data: item };
  }

  if (segments[2] === 'set-default' && method === 'PATCH') {
    const id = segments[1];
    rows = rows.map((r) => ({
      ...r,
      isDefault: r._id === id,
      updatedAt: nowIso(),
    }));
    updateRows(rows);
    const selected = rows.find((r) => r._id === id);
    return { data: selected };
  }

  if (segments[2] === 'duplicate' && method === 'POST') {
    const source = rows.find((r) => r._id === segments[1]);
    if (!source) return { status: 404, data: { message: 'Setting not found' } };

    const clone = {
      ...source,
      ...body,
      _id: createId('printer-setting'),
      isDefault: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    rows.push(clone);
    updateRows(rows);
    return { status: 201, data: clone };
  }

  if (segments[2] === 'export-template' && method === 'POST') {
    return {
      data: {
        id: createId('printer-template'),
        name: body?.name || 'Template',
        documentType: 'invoice',
        layout: {},
        isDefault: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
    };
  }

  if (method === 'GET' && segments.length === 1) {
    const docType = params.get('documentType');
    const data = docType ? rows.filter((r) => r.documentType === docType) : rows;
    return { data };
  }

  if (method === 'GET' && segments[1]) {
    const row = rows.find((r) => r._id === segments[1]);
    if (!row) return { status: 404, data: { message: 'Not found' } };
    return { data: row };
  }

  if (method === 'POST' && segments.length === 1) {
    const row = {
      ...body,
      _id: createId('printer-setting'),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    rows.push(row);
    updateRows(rows);
    return { status: 201, data: row };
  }

  if ((method === 'PUT' || method === 'PATCH') && segments[1]) {
    const idx = rows.findIndex((r) => r._id === segments[1]);
    if (idx < 0) return { status: 404, data: { message: 'Not found' } };

    rows[idx] = { ...rows[idx], ...body, updatedAt: nowIso() };
    updateRows(rows);
    return { data: rows[idx] };
  }

  if (method === 'DELETE' && segments[1]) {
    updateRows(rows.filter((r) => r._id !== segments[1]));
    return { status: 204, data: {} };
  }

  return { status: 404, data: { message: 'Printer settings endpoint not found' } };
};

const handlePrinterTypes = (
  method: HttpMethod,
  segments: string[],
  body: any
): MockResult => {
  let rows = getCollection('printer-types');

  const updateRows = (nextRows: any[]) => {
    rows = nextRows;
    setCollection('printer-types', rows);
  };

  if (segments[1] === 'type' && method === 'GET') {
    return { data: rows.filter((row) => row.type === segments[2]) };
  }

  if (segments[1] === 'brand' && method === 'GET') {
    return { data: rows.filter((row) => row.brand === segments[2]) };
  }

  if (method === 'GET' && segments.length === 1) return { data: rows };

  if (method === 'GET' && segments[1]) {
    const row = rows.find((r) => r._id === segments[1]);
    if (!row) return { status: 404, data: { message: 'Not found' } };
    return { data: row };
  }

  if (method === 'POST' && segments.length === 1) {
    const row = {
      ...body,
      _id: createId('printer-type'),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    rows.push(row);
    updateRows(rows);
    return { status: 201, data: row };
  }

  if ((method === 'PUT' || method === 'PATCH') && segments[1]) {
    const idx = rows.findIndex((r) => r._id === segments[1]);
    if (idx < 0) return { status: 404, data: { message: 'Not found' } };
    rows[idx] = { ...rows[idx], ...body, updatedAt: nowIso() };
    updateRows(rows);
    return { data: rows[idx] };
  }

  if (method === 'DELETE' && segments[1]) {
    updateRows(rows.filter((r) => r._id !== segments[1]));
    return { data: true };
  }

  return { status: 404, data: { message: 'Printer types endpoint not found' } };
};

const handleActivityLogs = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult => {
  let logs = getCollection('activityLogs');

  if (method === 'POST' && segments.length === 1) {
    const newLog = {
      id: createId('activity'),
      type: body?.type || 'system',
      message: body?.message || body?.action || 'Activity logged',
      time: body?.time || 'baru saja',
      status: body?.status || 'completed',
      priority: body?.priority || 'normal',
      amount: body?.amount,
      referenceNumber: body?.referenceNumber,
      userName: body?.userName,
      userRole: body?.userRole,
      createdAt: nowIso(),
    };
    logs.unshift(newLog);
    setCollection('activityLogs', logs.slice(0, 300));
    return { status: 201, data: { id: newLog.id, message: 'Activity log created' } };
  }

  const days = Number(params.get('days') || 7);
  const limit = Number(params.get('limit') || 20);

  if (segments[1] === 'recent' && method === 'GET') {
    return {
      data: {
        activities: logs.slice(0, limit),
        total: logs.length,
        dateRange: {
          start: nowIso(),
          end: nowIso(),
          days,
        },
      },
    };
  }

  if (segments[1] === 'stats' && method === 'GET') {
    const byTypeMap = new Map<string, { _id: string; count: number; totalAmount: number }>();
    const byStatusMap = new Map<string, { _id: string; count: number }>();

    for (const log of logs) {
      const type = String(log.type || 'system');
      const status = String(log.status || 'completed');
      const amount = Number(log.amount || 0);

      const typeItem = byTypeMap.get(type) || { _id: type, count: 0, totalAmount: 0 };
      typeItem.count += 1;
      typeItem.totalAmount += amount;
      byTypeMap.set(type, typeItem);

      const statusItem = byStatusMap.get(status) || { _id: status, count: 0 };
      statusItem.count += 1;
      byStatusMap.set(status, statusItem);
    }

    return {
      data: {
        byType: Array.from(byTypeMap.values()),
        byStatus: Array.from(byStatusMap.values()),
        dailyTrend: [],
        totalActivities: logs.length,
        dateRange: {
          start: nowIso(),
          end: nowIso(),
          days,
        },
      },
    };
  }

  return { status: 404, data: { message: 'Activity log endpoint not found' } };
};

const handleDeliveryNotesSpecial = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult | null => {
  const notes = getCollection('deliveryNotes');

  if (segments[0] === 'delivery-notes') {
    if (segments[1] === 'stats' && method === 'GET') {
      const stats = {
        total: notes.length,
        draft: notes.filter((n) => n.status === 'draft').length,
        sent_to_dapur: notes.filter((n) => n.status === 'sent_to_dapur').length,
        received_by_dapur: notes.filter((n) => n.status === 'received_by_dapur').length,
        completed: notes.filter((n) => n.status === 'completed').length,
        cancelled: notes.filter((n) => n.status === 'cancelled').length,
      };
      return { data: stats };
    }

    if (segments[1] === 'dashboard' && method === 'GET') {
      const recent = notes.slice(0, 10);
      const pending = notes.filter((n) => ['draft', 'sent_to_dapur'].includes(n.status));
      const completed = notes.filter((n) => n.status === 'completed');
      return {
        data: {
          recent,
          pending,
          completed,
          stats: {
            total: notes.length,
            pending: pending.length,
            completed: completed.length,
            cancelled: notes.filter((n) => n.status === 'cancelled').length,
          },
        },
      };
    }

    if (segments[1] === 'validate' && method === 'POST') {
      const errors: string[] = [];
      if (!body?.soId) errors.push('SO wajib diisi');
      if (!Array.isArray(body?.items) || body.items.length === 0) errors.push('Item wajib diisi');
      return { data: { valid: errors.length === 0, errors } };
    }

    if (segments[1] === 'bulk' && segments[2] === 'status' && method === 'PUT') {
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      const status = body?.status;
      const updated = notes
        .map((n) => (ids.includes(n._id) ? { ...n, status, updatedAt: nowIso() } : n));
      setCollection('deliveryNotes', updated);
      return { data: updated.filter((n) => ids.includes(n._id)) };
    }

    if (segments[1] === 'bulk-delete' && method === 'POST') {
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      setCollection('deliveryNotes', notes.filter((n) => !ids.includes(n._id)));
      return { status: 204, data: {} };
    }

    if (segments[1] === 'templates' && method === 'GET') {
      return {
        data: [
          {
            id: 'default-template',
            name: 'Template Default',
            description: 'Template standar dummy',
            template: {},
          },
        ],
      };
    }

    if (segments[1] === 'template' && segments[2] && method === 'POST') {
      const note = {
        _id: createId('dn'),
        dnNumber: `DN-${Date.now()}`,
        status: 'draft',
        items: body?.items || [],
        ...body,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      const next = [note, ...notes];
      setCollection('deliveryNotes', next);
      return { status: 201, data: note };
    }

    if (segments[1] === 'track' && method === 'GET') {
      const dnNumber = segments[2];
      const note = notes.find((n) => n.dnNumber === dnNumber);
      if (!note) return { status: 404, data: { message: 'Not found' } };
      return {
        data: {
          deliveryNote: note,
          trackingInfo: {
            currentLocation: 'Dalam perjalanan',
            estimatedDelivery: new Date(Date.now() + 3600000).toISOString(),
            lastUpdate: nowIso(),
            status: note.status || 'draft',
          },
        },
      };
    }

    if (segments[1] === 'export' && method === 'GET') {
      const format = params.get('format') || 'pdf';
      return {
        contentType: 'text/plain',
        data: `Dummy export delivery notes (${format}) generated at ${nowIso()}`,
      };
    }

    if (segments[2] === 'print' && method === 'GET') {
      return {
        contentType: 'text/plain',
        data: `Dummy print delivery note ${segments[1]} generated at ${nowIso()}`,
      };
    }

    if (segments[2] === 'history' && method === 'GET') {
      const note = notes.find((n) => n._id === segments[1]);
      return { data: { statusHistory: note?.statusHistory || [], auditLog: [] } };
    }

    if (segments[2] === 'qr-code' && method === 'POST') {
      return {
        data: {
          qrCode: `QR-${segments[1]}`,
          qrCodeUrl: `data:text/plain,QR-${segments[1]}`,
        },
      };
    }

    if (segments[2] === 'receive' && method === 'PUT') {
      const idx = notes.findIndex((n) => n._id === segments[1]);
      if (idx < 0) return { status: 404, data: { message: 'Not found' } };
      notes[idx] = {
        ...notes[idx],
        status: 'received_by_dapur',
        receivedBy: body?.receivedBy,
        receivedByDapurAt: body?.receivedAt || nowIso(),
        updatedAt: nowIso(),
      };
      setCollection('deliveryNotes', notes);
      return { data: notes[idx] };
    }

    if (segments[2] === 'quantities' && method === 'PUT') {
      const idx = notes.findIndex((n) => n._id === segments[1]);
      if (idx < 0) return { status: 404, data: { message: 'Not found' } };
      const updates = Array.isArray(body?.items) ? body.items : [];
      notes[idx] = {
        ...notes[idx],
        items: (notes[idx].items || []).map((item: any) => {
          const match = updates.find((u: any) => u.productId === item.productId);
          return match ? { ...item, deliveredQuantity: match.deliveredQuantity } : item;
        }),
        updatedAt: nowIso(),
      };
      setCollection('deliveryNotes', notes);
      return { data: notes[idx] };
    }
  }

  if (segments[0] === 'deliveryNotes') {
    if (segments[1] === 'generate-from-so' && method === 'POST') {
      const soId = segments[2];
      const salesOrders = getCollection('salesOrders');
      const so = salesOrders.find((item) => item._id === soId || item.id === soId) || null;
      const note = {
        _id: createId('dn'),
        dnNumber: `DN-${Date.now()}`,
        soId,
        status: 'draft',
        items: so?.items || [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
        isActive: true,
      };
      setCollection('deliveryNotes', [note, ...notes]);
      return { data: { deliveryNote: note, salesOrder: so } };
    }

    if (segments[1] === 'entity' && method === 'GET') {
      return { data: notes.filter((n) => n.entityId === segments[2]) };
    }

    if (segments[1] === 'status' && method === 'GET') {
      return { data: notes.filter((n) => n.status === segments[2]) };
    }

    if (segments[1] === 'search' && method === 'GET') {
      const q = String(params.get('q') || '').toLowerCase();
      const result = notes.filter((n) => JSON.stringify(n).toLowerCase().includes(q));
      return { data: result };
    }

    if (segments[2] === 'status' && (method === 'PUT' || method === 'PATCH')) {
      const idx = notes.findIndex((n) => n._id === segments[1]);
      if (idx < 0) return { status: 404, data: { message: 'Not found' } };
      notes[idx] = { ...notes[idx], status: body?.status, updatedAt: nowIso() };
      setCollection('deliveryNotes', notes);
      return { data: notes[idx] };
    }
  }

  return null;
};

const handlePurchaseRequestSpecial = (
  method: HttpMethod,
  segments: string[],
  body: any
): MockResult | null => {
  if (segments[0] !== 'purchaseRequests' || !segments[1]) return null;

  const rows = getCollection('purchaseRequests');
  const idx = rows.findIndex((r) => r._id === segments[1]);
  if (idx < 0) return { status: 404, data: { message: 'Purchase request not found' } };

  if (segments[2] === 'approve' && method === 'PUT') {
    rows[idx] = {
      ...rows[idx],
      status: 'approved',
      supplierId: body?.supplierId,
      paymentTerms: body?.paymentTerms,
      deliveryAddress: body?.deliveryAddress,
      updatedAt: nowIso(),
    };
    setCollection('purchaseRequests', rows);
    return { data: rows[idx] };
  }

  if (segments[2] === 'submit' && method === 'PUT') {
    rows[idx] = { ...rows[idx], status: 'submitted', updatedAt: nowIso() };
    setCollection('purchaseRequests', rows);
    return { data: rows[idx] };
  }

  if (segments[2] === 'convert-to-po' && method === 'POST') {
    const purchaseOrders = getCollection('purchaseOrders');
    const source = rows[idx];

    const po = {
      _id: createId('po'),
      poNumber: `PO-${Date.now()}`,
      orderDate: nowIso(),
      expectedDate: body?.expectedDate || nowIso(),
      status: 'draft',
      items: (source.items || []).map((item: any) => ({
        ...item,
        unitPrice: item.unitPrice || 0,
        totalPrice: Number(item.quantity || 0) * Number(item.unitPrice || 0),
      })),
      subtotal: source.subtotal || source.total || 0,
      tax: body?.taxRate || source.tax || 0,
      total: source.total || source.subtotal || 0,
      deliveryAddress: body?.deliveryAddress || source.deliveryAddress || '',
      paymentTerms: body?.paymentTerms || 'NET 30',
      supplierId: body?.supplierId,
      createdFromPRId: source._id,
      entityId: source.entityId,
      entityType: source.entityType,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: source.createdBy || 'dummy-system',
      isActive: true,
    };

    purchaseOrders.push(po);
    setCollection('purchaseOrders', purchaseOrders);

    rows[idx] = {
      ...rows[idx],
      status: 'converted',
      convertedToPOId: po._id,
      updatedAt: nowIso(),
    };
    setCollection('purchaseRequests', rows);

    return { data: { purchaseOrder: po, purchaseRequest: rows[idx] } };
  }

  return null;
};

const handlePurchaseOrderSpecial = (
  method: HttpMethod,
  segments: string[],
  body: any
): MockResult | null => {
  if (segments[0] !== 'purchaseOrders') return null;

  if (segments[1] === 'auto-convert-to-so' && method === 'POST') {
    const pos = getCollection('purchaseOrders').filter((po) => po.status !== 'cancelled');
    const salesOrders = getCollection('salesOrders');

    const created = pos.map((po) => {
      const so = {
        _id: createId('so'),
        soNumber: `SO-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        orderDate: nowIso(),
        deliveryDate: po.expectedDate || nowIso(),
        status: 'approved',
        items: po.items || [],
        subtotal: po.subtotal || 0,
        tax: po.tax || 0,
        total: po.total || 0,
        deliveryAddress: po.deliveryAddress || '',
        sourcePOId: po._id,
        entityId: po.entityId,
        entityType: po.entityType,
        entityName: po.entityName,
        targetEntityId: po.supplierId || po.targetEntityId || 'sekolah-1',
        targetEntityType: po.targetEntityType || 'sekolah',
        targetEntityName: po.targetEntityName || 'Sekolah Tujuan',
        createdBy: po.createdBy || 'dummy-system',
        createdAt: nowIso(),
        updatedAt: nowIso(),
        isActive: true,
      };
      salesOrders.push(so);
      return so;
    });

    setCollection('salesOrders', salesOrders);
    return {
      data: {
        success: true,
        message: 'Dummy auto convert PO to SO completed',
        createdCount: created.length,
        salesOrders: created,
      },
    };
  }

  if (!segments[1]) return null;

  const rows = getCollection('purchaseOrders');
  const idx = rows.findIndex((row) => row._id === segments[1]);
  if (idx < 0) return { status: 404, data: { message: 'Purchase order not found' } };

  const setStatus = (status: string, extra: Record<string, any> = {}) => {
    rows[idx] = { ...rows[idx], status, ...extra, updatedAt: nowIso() };
    setCollection('purchaseOrders', rows);
    return { data: rows[idx] };
  };

  if (segments[2] === 'send-to-koperasi' && method === 'POST') {
    return setStatus('sent_to_koperasi', { koperasiEntityId: body?.koperasiEntityId });
  }

  if (segments[2] === 'approve-and-send-to-koperasi' && method === 'POST') {
    return setStatus('sent_to_koperasi', { koperasiEntityId: body?.koperasiEntityId });
  }

  if (segments[2] === 'mark-as-received' && method === 'POST') {
    return setStatus('received_by_koperasi');
  }

  if (segments[2] === 'receive-by-koperasi' && method === 'POST') {
    return setStatus('received_by_koperasi', { receivedNotes: body?.notes });
  }

  if (segments[2] === 'receive-by-supplier' && method === 'POST') {
    return setStatus('confirmed', { confirmItems: body?.confirmItems || [], supplierNotes: body?.notes });
  }

  if (segments[2] === 'generate-ap' && method === 'POST') {
    const arapRows = getCollection('arap');
    const po = rows[idx];
    const ap = {
      _id: createId('ap'),
      type: 'AP',
      referenceType: 'PurchaseOrder',
      referenceId: po._id,
      entityId: po.entityId || 'koperasi-1',
      amount: Number(po.total || 0),
      status: 'unpaid',
      dueDate: nowIso(),
      paidAmount: 0,
      createdAt: nowIso(),
    };
    arapRows.push(ap);
    setCollection('arap', arapRows);

    return { data: { success: true, ap } };
  }

  return null;
};

const handleGoodsReceiptSpecial = (
  method: HttpMethod,
  segments: string[]
): MockResult | null => {
  if (segments[0] !== 'goodsReceiptNotes') return null;

  if (segments[1] === 'generate-from-dn' && method === 'POST') {
    const dnId = segments[2];
    const notes = getCollection('deliveryNotes');
    const dn = notes.find((n) => n._id === dnId);
    if (!dn) return { status: 404, data: { message: 'Delivery note not found' } };

    const grnRows = getCollection('goodsReceiptNotes');
    const grn = {
      _id: createId('grn'),
      grnNumber: `GRN-${Date.now()}`,
      dnId,
      status: 'draft',
      items: dn.items || [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: 'dummy-system',
      isActive: true,
    };

    grnRows.push(grn);
    setCollection('goodsReceiptNotes', grnRows);
    return { data: grn };
  }

  if (!segments[1]) return null;

  if (segments[2] === 'generate-invoice' && method === 'POST') {
    const invoices = getCollection('invoices');
    const invoice = {
      _id: createId('inv'),
      invoiceNumber: `INV-${Date.now()}`,
      invoiceDate: nowIso(),
      dueDate: nowIso(),
      status: 'draft',
      total: 0,
      items: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: 'dummy-system',
      isActive: true,
    };
    invoices.push(invoice);
    setCollection('invoices', invoices);
    return { data: { invoice } };
  }

  if (
    (segments[2] === 'generate-ap' || segments[2] === 'generate-ap-for-supplier') &&
    method === 'POST'
  ) {
    const arapRows = getCollection('arap');
    const ap = {
      _id: createId('ap'),
      type: 'AP',
      referenceType: 'GoodsReceiptNote',
      referenceId: segments[1],
      entityId: 'supplier-1',
      amount: 0,
      status: 'unpaid',
      dueDate: nowIso(),
      paidAmount: 0,
      createdAt: nowIso(),
    };
    arapRows.push(ap);
    setCollection('arap', arapRows);
    return { data: { ap } };
  }

  return null;
};

const handleInvoiceSpecial = (
  method: HttpMethod,
  segments: string[]
): MockResult | null => {
  if (segments[0] !== 'invoices') return null;

  const invoices = getCollection('invoices');

  if (segments[1] === 'test-auth' && method === 'GET') {
    return { data: { success: true, message: 'Dummy auth test passed' } };
  }

  if (segments[1] === 'debug' && method === 'GET') {
    return { data: { total: invoices.length, sample: invoices.slice(0, 5) } };
  }

  if (segments[1] === 'generate-from-po' && method === 'POST') {
    const poId = segments[2];
    const poRows = getCollection('purchaseOrders');
    const po = poRows.find((item) => item._id === poId);
    if (!po) return { status: 404, data: { message: 'Purchase order not found' } };

    const invoice = {
      _id: createId('inv'),
      invoiceNumber: `INV-${Date.now()}`,
      entityId: po.entityId,
      entityType: po.entityType,
      entityName: po.entityName,
      sourcePOId: po._id,
      invoiceDate: nowIso(),
      dueDate: nowIso(),
      status: 'sent',
      items: po.items || [],
      subtotal: po.subtotal || 0,
      tax: po.tax || 0,
      total: po.total || 0,
      deliveryAddress: po.deliveryAddress || '',
      notes: 'Generated from PO (dummy mode)',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: 'dummy-system',
      isActive: true,
    };

    invoices.push(invoice);
    setCollection('invoices', invoices);
    return { data: { invoice, purchaseOrder: po } };
  }

  if (segments[2] === 'mark-as-paid' && method === 'POST') {
    const idx = invoices.findIndex((inv) => inv._id === segments[1]);
    if (idx < 0) return { status: 404, data: { message: 'Invoice not found' } };

    invoices[idx] = {
      ...invoices[idx],
      status: 'paid',
      updatedAt: nowIso(),
    };
    setCollection('invoices', invoices);
    return { data: { message: 'Invoice marked as paid', invoice: invoices[idx] } };
  }

  return null;
};

const handleSalesOrderSpecial = (
  method: HttpMethod,
  segments: string[],
  body: any
): MockResult | null => {
  if (segments[0] !== 'salesOrders' || !segments[1]) return null;

  const rows = getCollection('salesOrders');
  const idx = rows.findIndex((row) => row._id === segments[1]);

  if (segments[1] === 'generate-invoice-from-so' && method === 'POST') {
    const soId = segments[2];
    const so = rows.find((item) => item._id === soId);
    if (!so) return { status: 404, data: { message: 'Sales order not found' } };

    const invoices = getCollection('invoices');
    const invoice = {
      _id: createId('inv'),
      invoiceNumber: `INV-${Date.now()}`,
      sourceSOId: so._id,
      invoiceDate: nowIso(),
      dueDate: nowIso(),
      status: 'draft',
      items: so.items || [],
      subtotal: so.subtotal || 0,
      tax: so.tax || 0,
      total: so.total || 0,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: 'dummy-system',
      isActive: true,
    };

    invoices.push(invoice);
    setCollection('invoices', invoices);
    return { data: { invoice, salesOrder: so } };
  }

  if (segments[1] === 'generate-from-po' && method === 'POST') {
    const poId = segments[2];
    const poRows = getCollection('purchaseOrders');
    const po = poRows.find((item) => item._id === poId);
    if (!po) return { status: 404, data: { message: 'Purchase order not found' } };

    const so = {
      _id: createId('so'),
      soNumber: `SO-${Date.now()}`,
      orderDate: nowIso(),
      deliveryDate: body?.deliveryDate || nowIso(),
      status: 'draft',
      items: po.items || [],
      subtotal: po.subtotal || 0,
      tax: po.tax || 0,
      total: po.total || 0,
      deliveryAddress: body?.deliveryAddress || po.deliveryAddress || '',
      notes: body?.notes,
      entityId: po.entityId,
      entityType: po.entityType,
      entityName: po.entityName,
      targetEntityId: body?.targetEntityId || 'sekolah-1',
      targetEntityType: body?.targetEntityType || 'sekolah',
      targetEntityName: body?.targetEntityName || 'Sekolah Tujuan',
      sourcePOId: po._id,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: 'dummy-system',
      isActive: true,
    };

    rows.push(so);
    setCollection('salesOrders', rows);
    return { data: so };
  }

  if (idx < 0) return { status: 404, data: { message: 'Sales order not found' } };

  return null;
};

const handleStockTransferSpecial = (
  method: HttpMethod,
  segments: string[],
  body: any
): MockResult | null => {
  if (segments[0] !== 'stockTransfers' || !segments[1]) return null;

  const rows = getCollection('stockTransfers');
  const idx = rows.findIndex((row) => row._id === segments[1]);
  if (idx < 0) return { status: 404, data: { message: 'Stock transfer not found' } };

  if (segments[2] === 'process' && method === 'PUT') {
    rows[idx] = {
      ...rows[idx],
      status: body?.status || rows[idx].status,
      updatedAt: nowIso(),
    };
    setCollection('stockTransfers', rows);
    return { data: rows[idx] };
  }

  return null;
};

const handleArapSpecial = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult | null => {
  if (segments[0] !== 'arap') return null;

  const rows = getCollection('arap');

  if (method === 'GET' && segments.length === 1) {
    const type = params.get('type');
    if (!type) return { data: rows };
    return { data: rows.filter((row) => String(row.type).toUpperCase() === String(type).toUpperCase()) };
  }

  if (segments[1] && method === 'PUT') {
    const idx = rows.findIndex((row) => row._id === segments[1]);
    if (idx < 0) return { status: 404, data: { message: 'ARAP not found' } };
    rows[idx] = { ...rows[idx], ...body, updatedAt: nowIso() };
    setCollection('arap', rows);
    return { data: rows[idx] };
  }

  return null;
};

const handleResourceCrud = (
  method: HttpMethod,
  segments: string[],
  params: URLSearchParams,
  body: any
): MockResult | null => {
  const resource = segments[0];
  if (!resource) return null;

  const storageKey = RESOURCE_STORAGE_MAP[resource];
  if (!storageKey) return null;

  let rows = getCollection(resource);

  if (resource === 'warehouses' && segments[1] === 'generate-code' && method === 'GET') {
    return { data: { code: `WH${String(rows.length + 1).padStart(3, '0')}` } };
  }

  if (resource === 'dapurs' && segments[2] === 'with-parent' && method === 'GET') {
    const dapur = rows.find((row) => row._id === segments[1]);
    if (!dapur) return { status: 404, data: { message: 'Dapur not found' } };
    const koperasis = getCollection('koperasis');
    const koperasi = koperasis.find((item) => item._id === dapur.koperasiId) || null;
    return { data: { dapur, koperasi } };
  }

  if (resource === 'customerOrders' && method === 'POST' && segments.length === 1) {
    const seq = rows.length + 1;
    const items = Array.isArray(body?.items) ? body.items : [];
    const subtotal = items.reduce((sum: number, item: any) => sum + Number(item.total || 0), 0);
    const tax = Number(body?.taxPercent || 0) / 100 * subtotal;
    const total = subtotal + tax;

    const row = {
      _id: createId('co'),
      orderNumber: body?.orderNumber || `CO-${Date.now()}-${seq}`,
      sekolahId: body?.sekolahId || 'sekolah-1',
      sekolahName: body?.sekolahName || 'Sekolah',
      orderDate: body?.orderDate || nowIso(),
      deliveryDate: body?.deliveryDate || nowIso(),
      status: body?.status || 'draft',
      items,
      subtotal,
      tax,
      total,
      deliveryAddress: body?.deliveryAddress || '',
      notes: body?.notes || '',
      entityId: body?.entityId || 'koperasi-1',
      entityType: body?.entityType || 'koperasi',
      entityName: body?.entityName || 'Koperasi',
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdBy: body?.createdBy || 'dummy-system',
      isActive: true,
    };

    rows.push(row);
    setCollection(resource, rows);
    return { status: 201, data: row };
  }

  if (method === 'GET' && segments.length === 1) {
    return { data: listWithQuery(rows, params) };
  }

  if (method === 'GET' && segments[1]) {
    const row = findById(rows, segments[1]);
    if (!row) return { status: 404, data: { message: `${resource} not found` } };
    return { data: row };
  }

  if (method === 'POST' && segments.length === 1) {
    const newRow = {
      ...body,
      _id: body?._id || createId(resource.slice(0, 3)),
      createdAt: body?.createdAt || nowIso(),
      updatedAt: nowIso(),
      createdBy: body?.createdBy || 'dummy-system',
      isActive: body?.isActive ?? true,
    };
    rows.push(newRow);
    setCollection(resource, rows);
    return { status: 201, data: newRow };
  }

  if ((method === 'PUT' || method === 'PATCH') && segments[1]) {
    const idx = rows.findIndex((row) => row._id === segments[1] || row.id === segments[1]);
    if (idx < 0) return { status: 404, data: { message: `${resource} not found` } };

    rows[idx] = {
      ...rows[idx],
      ...body,
      updatedAt: nowIso(),
    };
    setCollection(resource, rows);
    return { data: rows[idx] };
  }

  if (method === 'DELETE' && segments[1]) {
    const next = rows.filter((row) => row._id !== segments[1] && row.id !== segments[1]);
    setCollection(resource, next);
    return {
      status: 200,
      data: {
        success: true,
        message: `${resource} deleted`,
      },
    };
  }

  return null;
};

const handleHealth = (segments: string[]): MockResult | null => {
  if (segments[0] !== 'health') return null;
  return {
    data: {
      status: 'ok',
      mode: 'dummy',
      timestamp: nowIso(),
    },
  };
};

const normalizeEndpoint = (rawUrl: string): string => {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl, window.location.origin);
  } catch {
    return rawUrl;
  }

  const apiUrl = new URL(API_BASE_URL, window.location.origin);
  let path = parsed.pathname;

  if (parsed.origin === apiUrl.origin && path.startsWith(apiUrl.pathname)) {
    path = path.slice(apiUrl.pathname.length) || '/';
  } else if (path.startsWith('/api/')) {
    path = path.slice(4);
  }

  if (!path.startsWith('/')) {
    path = `/${path}`;
  }

  return `${path}${parsed.search}`;
};

const isApiLikeRequest = (rawUrl: string): boolean => {
  const endpoint = normalizeEndpoint(rawUrl);
  if (!endpoint.startsWith('/')) return false;

  const firstSegment = endpoint.split('?')[0].split('/').filter(Boolean)[0];
  if (!firstSegment) return false;

  return (
    firstSegment === 'api' ||
    firstSegment === 'health' ||
    firstSegment === 'auth' ||
    firstSegment === 'financial-reports' ||
    firstSegment === 'manufacturing' ||
    firstSegment === 'delivery-notes' ||
    firstSegment === 'printer-settings' ||
    firstSegment === 'printer-types' ||
    firstSegment === 'activity-logs' ||
    firstSegment in RESOURCE_STORAGE_MAP
  );
};

const parseBody = async (init?: RequestInit): Promise<any> => {
  const payload = init?.body;
  if (!payload) return null;

  if (typeof payload === 'string') {
    try {
      return JSON.parse(payload);
    } catch {
      return payload;
    }
  }

  return payload;
};

const toResponse = (result: MockResult): Response => {
  const status = result.status ?? 200;

  if (result.contentType && typeof result.data === 'string') {
    return new Response(result.data, {
      status,
      headers: {
        'Content-Type': result.contentType,
      },
    });
  }

  if (status === 204) {
    return new Response(null, { status });
  }

  return new Response(JSON.stringify(result.data ?? {}), {
    status,
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

export const handleMockApiRequest = async (
  rawUrl: string,
  init?: RequestInit
): Promise<Response> => {
  upsertDefaults();

  const endpoint = normalizeEndpoint(rawUrl);
  const url = new URL(endpoint, window.location.origin);
  const segments = url.pathname.split('/').filter(Boolean);

  const method = (init?.method || 'GET').toUpperCase() as HttpMethod;
  const body = await parseBody(init);
  const params = url.searchParams;

  const handlers: Array<MockResult | null> = [
    handleHealth(segments),
    handleAuth(method, segments, body, init?.headers),
    segments[0] === 'users' && segments[1] === 'stats' && segments[2] === 'superadmin'
      ? handleSuperAdminStats()
      : null,
    segments[0] === 'financial-reports' ? handleFinancialReports(segments, params) : null,
    segments[0] === 'manufacturing'
      ? handleManufacturing(method, segments, params, body)
      : null,
    segments[0] === 'printer-settings'
      ? handlePrinterSettings(method, segments, params, body)
      : null,
    segments[0] === 'printer-types' ? handlePrinterTypes(method, segments, body) : null,
    segments[0] === 'activity-logs' ? handleActivityLogs(method, segments, params, body) : null,
    handleDeliveryNotesSpecial(method, segments, params, body),
    handlePurchaseRequestSpecial(method, segments, body),
    handlePurchaseOrderSpecial(method, segments, body),
    handleGoodsReceiptSpecial(method, segments),
    handleInvoiceSpecial(method, segments),
    handleSalesOrderSpecial(method, segments, body),
    handleStockTransferSpecial(method, segments, body),
    handleArapSpecial(method, segments, params, body),
    handleResourceCrud(method, segments, params, body),
  ];

  const resolved = handlers.find((entry) => entry !== null);
  if (resolved) {
    return toResponse(resolved);
  }

  return toResponse({
    status: 200,
    data: {
      success: true,
      message: `Dummy fallback for ${method} ${url.pathname}`,
      data: [],
    },
  });
};

export const installMockFetch = () => {
  if (typeof window === 'undefined') return;
  if (!DUMMY_MODE) return;

  const globalAny = window as any;
  if (globalAny.__MBG_DUMMY_FETCH_INSTALLED__) return;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;

    if (!isApiLikeRequest(rawUrl)) {
      return originalFetch(input, init);
    }

    return handleMockApiRequest(rawUrl, init);
  };

  globalAny.__MBG_DUMMY_FETCH_INSTALLED__ = true;
  console.info('MBG dummy mode active: all API requests are mocked locally.');
};
