// Module Configuration System for MBG ERP
export interface ModuleConfig {
  id: string;
  name: string;
  description: string;
  icon: string;
  isActive: boolean;
  requiredRoles: string[];
  permissions: ModulePermission[];
  route?: string;
  parentModule?: string;
}

export interface ModulePermission {
  id: string;
  name: string;
  description: string;
  action: "create" | "read" | "update" | "delete" | "approve" | "export";
}

// Available Modules in MBG ERP System
export const MODULES: Record<string, ModuleConfig> = {
  // Core System Modules
  dashboard: {
    id: "dashboard",
    name: "Dashboard",
    description: "Overview dan ringkasan sistem",
    icon: "Home",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "supplier", "sekolah"],
    permissions: [
      {
        id: "dashboard.read",
        name: "View Dashboard",
        description: "Melihat dashboard",
        action: "read",
      },
    ],
    route: "/",
  },

  // User & Entity Management (Superadmin only)
  userManagement: {
    id: "userManagement",
    name: "User Management",
    description: "Manajemen pengguna sistem",
    icon: "Users",
    isActive: true,
    requiredRoles: ["superadmin"],
    permissions: [
      {
        id: "users.create",
        name: "Create User",
        description: "Membuat pengguna baru",
        action: "create",
      },
      {
        id: "users.read",
        name: "View Users",
        description: "Melihat daftar pengguna",
        action: "read",
      },
      {
        id: "users.update",
        name: "Edit User",
        description: "Mengedit pengguna",
        action: "update",
      },
      {
        id: "users.delete",
        name: "Delete User",
        description: "Menghapus pengguna",
        action: "delete",
      },
    ],
    route: "/admin/users",
  },

  entityManagement: {
    id: "entityManagement",
    name: "Entity Management",
    description: "Manajemen entitas organisasi",
    icon: "Building",
    isActive: true,
    requiredRoles: ["superadmin"],
    permissions: [
      {
        id: "entities.create",
        name: "Create Entity",
        description: "Membuat entitas baru",
        action: "create",
      },
      {
        id: "entities.read",
        name: "View Entities",
        description: "Melihat daftar entitas",
        action: "read",
      },
      {
        id: "entities.update",
        name: "Edit Entity",
        description: "Mengedit entitas",
        action: "update",
      },
      {
        id: "entities.delete",
        name: "Delete Entity",
        description: "Menghapus entitas",
        action: "delete",
      },
    ],
    route: "/admin/entities",
  },

  // Financial Management
  financial: {
    id: "financial",
    name: "Financial Dashboard",
    description: "Laporan keuangan dan analisis finansial",
    icon: "BarChart3",
    isActive: true,
    requiredRoles: ["superadmin"],
    permissions: [
      {
        id: "financial.read",
        name: "View Financial Reports",
        description: "Melihat laporan keuangan",
        action: "read",
      },
      {
        id: "financial.export",
        name: "Export Reports",
        description: "Export laporan keuangan",
        action: "export",
      },
    ],
    route: "/financial",
  },

  // Delivery Note Management
  deliveryNote: {
    id: "deliveryNote",
    name: "Delivery Note",
    description: "Manajemen surat jalan dan tracking pengiriman",
    icon: "Truck",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "supplier"],
    permissions: [
      {
        id: "deliveryNote.create",
        name: "Create Delivery Note",
        description: "Membuat surat jalan baru",
        action: "create",
      },
      {
        id: "deliveryNote.read",
        name: "View Delivery Notes",
        description: "Melihat daftar surat jalan",
        action: "read",
      },
      {
        id: "deliveryNote.update",
        name: "Edit Delivery Note",
        description: "Mengedit surat jalan",
        action: "update",
      },
      {
        id: "deliveryNote.delete",
        name: "Delete Delivery Note",
        description: "Menghapus surat jalan",
        action: "delete",
      },
      {
        id: "deliveryNote.approve",
        name: "Approve Delivery Note",
        description: "Menyetujui surat jalan",
        action: "approve",
      },
      {
        id: "deliveryNote.export",
        name: "Export Delivery Notes",
        description: "Export surat jalan",
        action: "export",
      },
    ],
    route: "/delivery-notes",
  },

  // Sales Order Management
  salesOrder: {
    id: "salesOrder",
    name: "Sales Order",
    description: "Manajemen sales order dan order tracking",
    icon: "FileText",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "supplier"],
    permissions: [
      {
        id: "salesOrder.create",
        name: "Create Sales Order",
        description: "Membuat sales order baru",
        action: "create",
      },
      {
        id: "salesOrder.read",
        name: "View Sales Orders",
        description: "Melihat daftar sales order",
        action: "read",
      },
      {
        id: "salesOrder.update",
        name: "Edit Sales Order",
        description: "Mengedit sales order",
        action: "update",
      },
      {
        id: "salesOrder.delete",
        name: "Delete Sales Order",
        description: "Menghapus sales order",
        action: "delete",
      },
      {
        id: "salesOrder.approve",
        name: "Approve Sales Order",
        description: "Menyetujui sales order",
        action: "approve",
      },
      {
        id: "salesOrder.export",
        name: "Export Sales Orders",
        description: "Export sales order",
        action: "export",
      },
    ],
    route: "/sales-orders",
  },

  // Product Management
  products: {
    id: "products",
    name: "Product Management",
    description: "Manajemen produk dan item",
    icon: "Package",
    isActive: true,
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "ahligizi",
      "akunting",
      "supplier",
    ],
    permissions: [
      {
        id: "products.create",
        name: "Create Product",
        description: "Membuat produk baru",
        action: "create",
      },
      {
        id: "products.read",
        name: "View Products",
        description: "Melihat daftar produk",
        action: "read",
      },
      {
        id: "products.update",
        name: "Edit Product",
        description: "Mengedit produk",
        action: "update",
      },
      {
        id: "products.delete",
        name: "Delete Product",
        description: "Menghapus produk",
        action: "delete",
      },
    ],
    route: "/products",
  },

  // Purchase Module
  purchase: {
    id: "purchase",
    name: "Purchase Management",
    description: "Manajemen pembelian (PR, PO, GRN)",
    icon: "ShoppingCart",
    isActive: true,
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "ahligizi",
      "akunting",
      "operasional",
      "supplier",
    ],
    permissions: [
      {
        id: "purchase.pr.create",
        name: "Create PR",
        description: "Membuat Purchase Request",
        action: "create",
      },
      {
        id: "purchase.pr.read",
        name: "View PR",
        description: "Melihat Purchase Request",
        action: "read",
      },
      {
        id: "purchase.pr.approve",
        name: "Approve PR",
        description: "Menyetujui Purchase Request",
        action: "approve",
      },
      {
        id: "purchase.po.create",
        name: "Create PO",
        description: "Membuat Purchase Order",
        action: "create",
      },
      {
        id: "purchase.po.read",
        name: "View PO",
        description: "Melihat Purchase Order",
        action: "read",
      },
      {
        id: "purchase.grn.create",
        name: "Create GRN",
        description: "Membuat Good Receipt Note",
        action: "create",
      },
      {
        id: "purchase.grn.read",
        name: "View GRN",
        description: "Melihat Good Receipt Note",
        action: "read",
      },
      {
        id: "purchase.export",
        name: "Export Purchase",
        description: "Export data pembelian",
        action: "export",
      },
    ],
    route: "/purchase",
  },

  // Sales Management Module
  salesManagement: {
    id: "salesManagement",
    name: "Sales Management",
    description: "Manajemen sales order dan hubungan dengan pelanggan",
    icon: "Truck",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "akunting", "supplier"],
    permissions: [
      {
        id: "salesManagement.order.create",
        name: "Create Sales Order",
        description: "Membuat sales order baru",
        action: "create",
      },
      {
        id: "salesManagement.order.read",
        name: "View Sales Order",
        description: "Melihat sales order",
        action: "read",
      },
      {
        id: "salesManagement.order.update",
        name: "Update Sales Order",
        description: "Mengupdate sales order",
        action: "update",
      },
      {
        id: "salesManagement.order.delete",
        name: "Delete Sales Order",
        description: "Menghapus sales order",
        action: "delete",
      },
      {
        id: "salesManagement.analytics.read",
        name: "View Analytics",
        description: "Melihat analitik penjualan",
        action: "read",
      },
    ],
    route: "/sales-management",
  },

  // Customer Management Module
  sales: {
    id: "sales",
    name: "Customer Management",
    description: "Manajemen pesanan makanan sekolah dengan porsi",
    icon: "FileText",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "akunting", "supplier"],
    permissions: [
      {
        id: "sales.order.create",
        name: "Create Order",
        description: "Membuat pesanan makanan sekolah",
        action: "create",
      },
      {
        id: "sales.order.read",
        name: "View Order",
        description: "Melihat pesanan makanan sekolah",
        action: "read",
      },
      {
        id: "sales.order.update",
        name: "Update Order",
        description: "Mengupdate pesanan makanan sekolah",
        action: "update",
      },
      {
        id: "sales.order.delete",
        name: "Delete Order",
        description: "Menghapus pesanan makanan sekolah",
        action: "delete",
      },
    ],
    route: "/sales",
  },

  // Inventory Module
  inventory: {
    id: "inventory",
    name: "Inventory Management",
    description: "Manajemen stok dan inventory",
    icon: "Package",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi"],
    permissions: [
      {
        id: "inventory.read",
        name: "View Inventory",
        description: "Melihat stok inventory",
        action: "read",
      },
      {
        id: "inventory.update",
        name: "Update Inventory",
        description: "Update stok inventory",
        action: "update",
      },
      {
        id: "inventory.opname",
        name: "Stock Opname",
        description: "Melakukan stock opname",
        action: "create",
      },
      {
        id: "inventory.transfer",
        name: "Transfer Stock",
        description: "Transfer stok antar gudang",
        action: "create",
      },
      {
        id: "inventory.return",
        name: "Stock Return",
        description: "Proses pengembalian stok",
        action: "create",
      },
      {
        id: "inventory.export",
        name: "Export Inventory",
        description: "Export data inventory",
        action: "export",
      },
    ],
    route: "/inventory",
  },

  // Warehouse Module
  warehouse: {
    id: "warehouse",
    name: "Warehouse Management",
    description: "Manajemen gudang multi lokasi",
    icon: "Warehouse",
    isActive: true,
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "akunting",
      "operasional",
    ],
    permissions: [
      {
        id: "warehouse.create",
        name: "Create Warehouse",
        description: "Membuat gudang baru",
        action: "create",
      },
      {
        id: "warehouse.read",
        name: "View Warehouse",
        description: "Melihat data gudang",
        action: "read",
      },
      {
        id: "warehouse.update",
        name: "Edit Warehouse",
        description: "Mengedit data gudang",
        action: "update",
      },
      {
        id: "warehouse.transfer",
        name: "Warehouse Transfer",
        description: "Transfer antar gudang",
        action: "create",
      },
    ],
    route: "/warehouse",
  },

  // Stock Transfer Orders Module
  stockTransfer: {
    id: "stockTransfer",
    name: "Stock Transfer",
    description: "Manajemen transfer stok antar lokasi",
    icon: "RefreshCcw",
    isActive: false, // Disabled - not needed for now
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "akunting",
      "operasional",
    ],
    permissions: [
      {
        id: "stockTransfer.create",
        name: "Create STO",
        description: "Membuat Stock Transfer Order",
        action: "create",
      },
      {
        id: "stockTransfer.read",
        name: "View STO",
        description: "Melihat Stock Transfer Order",
        action: "read",
      },
      {
        id: "stockTransfer.approve",
        name: "Approve STO",
        description: "Menyetujui Stock Transfer Order",
        action: "approve",
      },
      {
        id: "stockTransfer.return",
        name: "Stock Return",
        description: "Membuat Stock Return (SR)",
        action: "create",
      },
      {
        id: "stockTransfer.export",
        name: "Export STO",
        description: "Export data STO",
        action: "export",
      },
    ],
    route: "/stock-transfer",
  },

  // Manufacturing Module
  manufacturing: {
    id: "manufacturing",
    name: "Manufacturing",
    description: "Manajemen produksi dan resep",
    icon: "Factory",
    isActive: true, // Enabled for testing
    requiredRoles: ["superadmin", "koperasi", "dapur", "ahligizi", "akunting"],
    permissions: [
      {
        id: "manufacturing.recipe.create",
        name: "Create Recipe",
        description: "Membuat resep masakan",
        action: "create",
      },
      {
        id: "manufacturing.recipe.read",
        name: "View Recipe",
        description: "Melihat resep masakan",
        action: "read",
      },
      {
        id: "manufacturing.production.create",
        name: "Create Production",
        description: "Membuat order produksi",
        action: "create",
      },
      {
        id: "manufacturing.production.read",
        name: "View Production",
        description: "Melihat order produksi",
        action: "read",
      },
    ],
    route: "/manufacturing",
  },

  // Ahli Gizi Module (Disabled - functionality moved to dashboard)
  ahligizi: {
    id: "ahligizi",
    name: "Ahli Gizi",
    description: "Manajemen menu dan nutrisi",
    icon: "ChefHat",
    isActive: false, // Disabled - functionality available in dashboard
    requiredRoles: ["superadmin", "ahligizi"],
    permissions: [
      {
        id: "ahligizi.menu.create",
        name: "Create Menu",
        description: "Membuat menu perencanaan",
        action: "create",
      },
      {
        id: "ahligizi.menu.read",
        name: "View Menu",
        description: "Melihat menu perencanaan",
        action: "read",
      },
      {
        id: "ahligizi.nutrition.calculate",
        name: "Calculate Nutrition",
        description: "Menghitung nilai nutrisi",
        action: "create",
      },
      {
        id: "ahligizi.ingredients.manage",
        name: "Manage Ingredients",
        description: "Mengelola bahan baku",
        action: "create",
      },
    ],
    route: "/ahligizi",
  },

  // Dapur Module (Disabled - now handled by main dashboard)
  dapur: {
    id: "dapur",
    name: "Dapur Dashboard",
    description: "Dashboard operasional dapur",
    icon: "ChefHat",
    isActive: false, // Disabled - now handled by main dashboard
    requiredRoles: ["superadmin", "dapur", "ahligizi", "akunting"],
    permissions: [
      {
        id: "dapur.overview.read",
        name: "View Overview",
        description: "Melihat overview dapur",
        action: "read",
      },
      {
        id: "dapur.activities.read",
        name: "View Activities",
        description: "Melihat aktivitas dapur",
        action: "read",
      },
      {
        id: "dapur.quickactions.access",
        name: "Quick Actions",
        description: "Akses aksi cepat",
        action: "read",
      },
    ],
    route: "/dapur",
  },

  // Assets Module (Ompreng Tracking)
  assets: {
    id: "assets",
    name: "Asset Management",
    description: "Manajemen aset logistik (Ompreng)",
    icon: "Package",
    isActive: true, // Aktifkan modul Asset Management
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "ahligizi",
      "akunting",
      "sekolah",
      "operasional",
    ],
    permissions: [
      {
        id: "assets.create",
        name: "Create Asset",
        description: "Membuat aset baru",
        action: "create",
      },
      {
        id: "assets.read",
        name: "View Assets",
        description: "Melihat daftar aset",
        action: "read",
      },
      {
        id: "assets.update",
        name: "Update Asset",
        description: "Update status aset",
        action: "update",
      },
      {
        id: "assets.track",
        name: "Track Assets",
        description: "Tracking aset keluar/masuk",
        action: "create",
      },
    ],
    route: "/assets",
  },

  // Reports Module
  reports: {
    id: "reports",
    name: "Reports & Analytics",
    description: "Laporan dan analitik sistem",
    icon: "FileText",
    isActive: true,
    requiredRoles: [
      "superadmin",
      "koperasi",
      "dapur",
      "ahligizi",
      "akunting",
      "operasional",
    ],
    permissions: [
      {
        id: "reports.purchase",
        name: "Purchase Reports",
        description: "Laporan pembelian",
        action: "read",
      },
      {
        id: "reports.sales",
        name: "Sales Reports",
        description: "Laporan penjualan",
        action: "read",
      },
      {
        id: "reports.inventory",
        name: "Inventory Reports",
        description: "Laporan inventory",
        action: "read",
      },
      {
        id: "reports.export",
        name: "Export Reports",
        description: "Export laporan",
        action: "export",
      },
    ],
    route: "/reports",
  },

  // Accounts Payable Module
  accountsPayable: {
    id: "accountsPayable",
    name: "Accounts Payable",
    description: "Manajemen hutang dan pembayaran ke supplier",
    icon: "DollarSign",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "akunting"],
    permissions: [
      {
        id: "accountsPayable.read",
        name: "View AP",
        description: "Melihat daftar hutang",
        action: "read",
      },
      {
        id: "accountsPayable.update",
        name: "Update AP",
        description: "Update status pembayaran",
        action: "update",
      },
      {
        id: "accountsPayable.return",
        name: "Invoice Returns",
        description: "Proses retur invoice (FK rev)",
        action: "create",
      },
      {
        id: "accountsPayable.payment",
        name: "Process Payment",
        description: "Proses pembayaran ke supplier",
        action: "create",
      },
      {
        id: "accountsPayable.export",
        name: "Export AP",
        description: "Export data hutang",
        action: "export",
      },
    ],
    route: "/accounts-payable",
  },

  // Accounts Receivable Module
  accountsReceivable: {
    id: "accountsReceivable",
    name: "Accounts Receivable",
    description: "Manajemen piutang dan penerimaan pembayaran",
    icon: "DollarSign",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "akunting"],
    permissions: [
      {
        id: "accountsReceivable.read",
        name: "View AR",
        description: "Melihat daftar piutang",
        action: "read",
      },
      {
        id: "accountsReceivable.update",
        name: "Update AR",
        description: "Update status penerimaan",
        action: "update",
      },
      {
        id: "accountsReceivable.return",
        name: "Credit Notes",
        description: "Proses nota kredit",
        action: "create",
      },
      {
        id: "accountsReceivable.payment",
        name: "Record Payment",
        description: "Catat penerimaan pembayaran",
        action: "create",
      },
      {
        id: "accountsReceivable.export",
        name: "Export AR",
        description: "Export data piutang",
        action: "export",
      },
    ],
    route: "/accounts-receivable",
  },

  // Invoice Module
  invoice: {
    id: "invoice",
    name: "Invoice",
    description: "Manajemen invoice dan status pembayaran",
    icon: "FileText",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "akunting", "supplier"],
    permissions: [
      {
        id: "invoice.read",
        name: "View Invoice",
        description: "Melihat daftar invoice",
        action: "read",
      },
      {
        id: "invoice.create",
        name: "Create Invoice",
        description: "Membuat invoice baru",
        action: "create",
      },
      {
        id: "invoice.update",
        name: "Update Invoice",
        description: "Update status invoice",
        action: "update",
      },
      {
        id: "invoice.delete",
        name: "Delete Invoice",
        description: "Hapus invoice",
        action: "delete",
      },
      {
        id: "invoice.payment",
        name: "Mark as Paid",
        description: "Tandai invoice sebagai lunas",
        action: "update",
      },
    ],
    route: "/invoice",
  },

  // Printer Settings Module
  printerSettings: {
    id: "printerSettings",
    name: "Printer Settings",
    description: "Konfigurasi layout printer per entitas",
    icon: "Printer",
    isActive: true,
    requiredRoles: ["superadmin", "koperasi", "dapur", "supplier"],
    permissions: [
      {
        id: "printerSettings.create",
        name: "Create Setting",
        description: "Membuat pengaturan printer baru",
        action: "create",
      },
      {
        id: "printerSettings.read",
        name: "View Settings",
        description: "Melihat pengaturan printer",
        action: "read",
      },
      {
        id: "printerSettings.update",
        name: "Edit Setting",
        description: "Mengedit pengaturan printer",
        action: "update",
      },
      {
        id: "printerSettings.delete",
        name: "Delete Setting",
        description: "Menghapus pengaturan printer",
        action: "delete",
      },
      {
        id: "printerSettings.export",
        name: "Export Settings",
        description: "Export pengaturan printer",
        action: "export",
      },
    ],
    route: "/printer-settings",
  },

  // System Settings
  settings: {
    id: "settings",
    name: "System Settings",
    description: "Pengaturan sistem dan modul",
    icon: "Settings",
    isActive: true,
    requiredRoles: ["superadmin"],
    permissions: [
      {
        id: "settings.modules",
        name: "Module Settings",
        description: "Pengaturan modul sistem",
        action: "update",
      },
      {
        id: "settings.permissions",
        name: "Permission Settings",
        description: "Pengaturan permission",
        action: "update",
      },
      {
        id: "settings.system",
        name: "System Settings",
        description: "Pengaturan sistem umum",
        action: "update",
      },
    ],
    route: "/admin/settings",
  },
};

// Helper functions
export const getActiveModules = (): ModuleConfig[] => {
  return Object.values(MODULES).filter((module) => module.isActive);
};

export const getModulesForRole = (role: string): ModuleConfig[] => {
  return Object.values(MODULES).filter(
    (module) => module.isActive && module.requiredRoles.includes(role)
  );
};

export const hasModuleAccess = (
  userRole: string,
  moduleId: string
): boolean => {
  const module = MODULES[moduleId];
  return module
    ? module.isActive && module.requiredRoles.includes(userRole)
    : false;
};

export const hasPermission = (
  userPermissions: string[],
  permissionId: string
): boolean => {
  return userPermissions.includes(permissionId);
};

// Mapping akses modul per entity + role
export const MODULE_ACCESS: Record<string, Record<string, string[]>> = {
  dapur: {
    ahligizi: ["dashboard", "products", "manufacturing", "purchase"],
    akunting: ["dashboard", "products", "purchase", "inventory", "reports"],
  },
  koperasi: {
    operasional: ["dashboard", "products", "inventory", "warehouse", "assets", "purchase", "deliveryNote", "reports"],
    akunting: ["dashboard", "products", "purchase", "salesManagement", "reports", "accountsPayable", "accountsReceivable"],
  },
  supplier: {
  user: [
    "dashboard", 
    "products", 
    "purchase", 
    "sales", 
    "salesOrder",
    "deliveryNote", 
    "invoice"
  ],
  admin: [
    "dashboard", 
    "products", 
    "purchase", 
    "sales", 
    "salesOrder",
    "deliveryNote", 
    "invoice"
  ],
},
  // Dashboard & Printer Settings akan selalu ditambahkan oleh fungsi getModulesForEntityRole
  // Invoice akan ditambahkan untuk semua role kecuali ahligizi
};

// Fungsi baru: filter modul berdasarkan entityType + role
export function getModulesForEntityRole(
  entityType: string,
  role: string
): ModuleConfig[] {
  if (role === "superadmin") {
    // Superadmin bisa melihat semua modul yang aktif dengan urutan yang benar
    const superadminModules = [
      "dashboard",
      "financial",
      "userManagement",
      "entityManagement",
      "products",
      "purchase",
      "salesManagement",
      "inventory",
      "warehouse",
      "reports",
      "accountsPayable",
      "accountsReceivable",
      "invoice",
      "deliveryNote",
      "printerSettings",
      "assets",
      "manufacturing",
      "settings",
    ];

    const orderedModules: ModuleConfig[] = [];
    const moduleMap = new Map(
      Object.values(MODULES).map((module) => [module.id, module])
    );

    // Tambahkan modul sesuai urutan yang diinginkan
    for (const moduleId of superadminModules) {
      const module = moduleMap.get(moduleId);
      if (module && module.isActive) {
        orderedModules.push(module);
      }
    }

    return orderedModules;
  }
  // Cek apakah ada mapping khusus untuk entityType + role
  const allowedModuleIds = MODULE_ACCESS[entityType]?.[role] || [];
  // Dashboard & Printer Settings harus selalu tampil
  const alwaysVisible = ["dashboard", "printerSettings"];
  // Invoice hanya untuk role tertentu (bukan ahligizi)
  const invoiceVisible = role !== "ahligizi" ? ["invoice"] : [];
  // Gabungkan dan hilangkan duplikat
  const finalModuleIds = Array.from(
    new Set([...allowedModuleIds, ...alwaysVisible, ...invoiceVisible])
  );
  // Jika tidak ada mapping khusus, gunakan requiredRoles dari modul + alwaysVisible
  if (allowedModuleIds.length === 0) {
    return Object.values(MODULES).filter(
      (module) =>
        module.isActive &&
        (module.requiredRoles.includes(role) ||
          alwaysVisible.includes(module.id))
    );
  }
  // Gunakan mapping khusus jika ada, dan pastikan dashboard, invoice & printerSettings selalu tampil
  return Object.values(MODULES).filter(
    (module) => module.isActive && finalModuleIds.includes(module.id)
  );
}

// Fungsi fallback untuk role yang tidak ada di database
export function getModulesForRoleFallback(role: string): ModuleConfig[] {
  // Mapping fallback untuk role yang tidak ada di database
  const fallbackModules: Record<string, string[]> = {
    superadmin: [
      "dashboard",
      "financial",
      "userManagement",
      "entityManagement",
      "products",
      "purchase",
      "sales",
      "inventory",
      "warehouse",
      "reports",
      "accountsPayable",
      "accountsReceivable",
      "invoice",
      "printerSettings",
      "assets",
      "manufacturing",
      "settings",
    ],
    koperasi: [
      "dashboard",
      "products",
      "purchase",
      "sales",
      "salesManagement",
      "inventory",
      "warehouse",
      "reports",
      "accountsPayable",
      "accountsReceivable",
      "deliveryNote",
      "printerSettings",
    ],
    akunting: [
      "dashboard",
      "products",
      "purchase",
      "sales",
      "salesManagement",
      "inventory",
      "warehouse",
      "reports",
      "accountsPayable",
      "accountsReceivable",
      "invoice",
      "deliveryNote",
      "printerSettings",
      "assets",
      "manufacturing",
    ],
    operasional: [
      "dashboard",
      "products",
      "purchase",
      "sales",
      "inventory",
      "warehouse",
      "assets",
      "reports",
      "accountsPayable",
      "accountsReceivable",
      "deliveryNote",
      "printerSettings",
    ],
    dapur: [
      "dashboard",
      "products",
      "purchase",
      "inventory",
      "warehouse",
      "manufacturing",
      "reports",
      "deliveryNote",
      "printerSettings",
    ],
    ahligizi: ["dashboard", "products", "purchase", "manufacturing", "printerSettings"],
    supplier: [
      "dashboard",
      "products",
      "purchase",
      "sales",
      "salesManagement",
      "deliveryNote",
      "printerSettings",
    ],
  };

  const allowedModuleIds = fallbackModules[role] || [];

  // Untuk superadmin, pastikan urutan yang benar
  if (role === "superadmin") {
    const orderedModules: ModuleConfig[] = [];
    const moduleMap = new Map(
      Object.values(MODULES).map((module) => [module.id, module])
    );

    // Tambahkan modul sesuai urutan yang diinginkan
    for (const moduleId of allowedModuleIds) {
      const module = moduleMap.get(moduleId);
      if (module && module.isActive) {
        orderedModules.push(module);
      }
    }

    return orderedModules;
  }

  return Object.values(MODULES).filter(
    (module) => module.isActive && allowedModuleIds.includes(module.id)
  );
}
