// Database connection and schema untuk MongoDB
// Ini akan berisi model-model untuk semua entitas

export interface DBEntity {
  _id?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isActive: boolean;
}

// User & Authentication
export interface User extends DBEntity {
  email: string;
  password: string; // hashed
  name: string;
  role: 'supplier' | 'koperasi' | 'dapur' | 'sekolah' | 'operasional';
  entityId: string;
  entityName: string;
  entityType?: string;
  permissions: string[];
}

// Supplier Entity
export interface Supplier extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  contactPerson: string;
  paymentTerms: string;
  isVerified: boolean;
  connectedKoperasiIds: string[];
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
}

// Koperasi Entity  
export interface Koperasi extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  director: string;
}

// Dapur Entity
export interface Dapur extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  koperasiId: string;
  managerId: string;
  capacity: number;
  operationalHours: string;
}

// Sekolah Entity
export interface Sekolah extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  principalName: string;
  studentCount: number;
  koperasiId: string;
  dapurId: string;
}

// Product Management
export interface Product extends DBEntity {
  code: string;
  name: string;
  description: string;
  category: 'bahan-baku' | 'produk-jadi' | 'aset-logistik' | string; // Allow custom categories
  unit: string;
  alternativeUnits: { unit: string; conversion: number }[];
  barcode?: string;
  qrCode?: string;
  sku?: string;
  minimumStock: number;
  unitPrice: number; // harga beli
  sellingPrice: number; // harga jual
  supplierIds: string[];
  // Entity isolation fields
  entityId: string; // ID entitas pemilik (koperasi, dapur, supplier, sekolah)
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName: string; // Nama entitas untuk referensi
  // Koperasi relation fields
  koperasiId?: string; // ID koperasi yang memiliki produk ini
  koperasiName?: string; // Nama koperasi untuk referensi
}

// Inventory Management
export interface InventoryItem extends DBEntity {
  productId: string;
  warehouseId: string;
  quantity: number;
  reservedQuantity: number;
  unit: string;
  batchNumber?: string;
  expiryDate?: Date;
  cost: number;
  location: string;
}

// Warehouse Management
export interface Warehouse extends DBEntity {
  code: string;
  name: string;
  address: string;
  type: 'koperasi' | 'dapur';
  entityId: string;
  managerId: string;
  capacity: number;
}

// Purchase Request (Dapur -> Koperasi)
export interface PurchaseRequest extends DBEntity {
  prNumber: string;
  dapurId: string;
  requestDate: Date;
  requiredDate: Date;
  status: 'draft' | 'submitted' | 'approved' | 'rejected' | 'converted' | 'pending';
  items: {
    productId: string;
    quantity: number;
    unit: string;
    notes?: string;
  }[];
  requestedBy: string;
  approvedBy?: string;
  approvalDate?: Date;
  notes: string;
  convertedToPOId?: string;
  // Split PO fields
  sourcePOId?: string;
  sourceEntityType?: string;
  sourceEntityId?: string;
  splitPRs?: string[];
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  expectedDeliveryDate?: Date;
  // Tambahan untuk PR koperasi ke supplier
  supplierId?: string;
  paymentTerms?: string;
  deliveryAddress?: string;
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
}

// Purchase Order (Koperasi -> Supplier)
export interface PurchaseOrder extends DBEntity {
  poNumber: string;
  supplierId: string;
  orderDate: Date;
  expectedDate: Date;
  status: 'draft' | 'sent' | 'confirmed' | 'partial' | 'completed' | 'cancelled' | 'approved' | 'sent_to_koperasi' | 'received_by_koperasi' | 'converted_to_invoice' | 'split_to_internal';
  items: {
    productId: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
    receivedQuantity: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  paymentTerms: string;
  deliveryAddress: string;
  createdFromPRId?: string;
  approvedBy: string;
  targetEntityId?: string;
  targetEntityType?: string;
  sourcePOId?: string;
  splitPRs?: string[];
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
}

// Goods Receipt Note
export interface GoodsReceiptNote extends DBEntity {
  grnNumber: string;
  poId: string;
  supplierId: string;
  warehouseId: string;
  receiptDate: Date;
  status: 'draft' | 'completed' | 'processed' | 'received';
  items: {
    productId: string;
    orderedQuantity: number;
    receivedQuantity: number;
    unit: string;
    batchNumber?: string;
    expiryDate?: Date;
    condition: 'good' | 'damaged' | 'expired';
    notes?: string;
  }[];
  receivedBy: string;
  supplierDeliveryNote?: string;
}

// Sales Order (Koperasi -> Sekolah)
export interface SalesOrder extends DBEntity {
  soNumber: string;
  sekolahId: string;
  orderDate: Date;
  deliveryDate: Date;
  status: 'draft' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
  items: {
    productId: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
    deliveredQuantity: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;
}

// Delivery Note
export interface DeliveryNote extends DBEntity {
  dnNumber: string;
  soId: string;
  sekolahId: string;
  deliveryDate: Date;
  driverId: string;
  status: 'preparing' | 'in-transit' | 'delivered' | 'rejected';
  items: {
    productId: string;
    quantity: number;
    unit: string;
    deliveredQuantity: number;
    condition: 'good' | 'damaged';
  }[];
  driverName: string;
  vehicleNumber: string;
  qrCode: string;
  deliveredBy?: string;
  receivedBy?: string;
  deliveryTime?: Date;
  receivingTime?: Date;
  notes?: string;
}

// Manufacturing/Production
export interface Recipe extends DBEntity {
  code: string;
  name: string;
  description: string;
  outputProductId: string;
  outputQuantity: number;
  outputUnit: string;
  ingredients: {
    productId: string;
    quantity: number;
    unit: string;
  }[];
  instructions: string;
  preparationTime: number; // in minutes
  cookingTime: number; // in minutes
  servingSize: number;
}

export interface ProductionOrder extends DBEntity {
  poNumber: string;
  dapurId: string;
  recipeId: string;
  productionDate: Date;
  plannedQuantity: number;
  actualQuantity?: number;
  status: 'planned' | 'in-progress' | 'completed' | 'cancelled';
  startTime?: Date;
  endTime?: Date;
  producedBy?: string;
  qualityCheck?: {
    passed: boolean;
    notes: string;
    checkedBy: string;
    checkDate: Date;
  };
  notes?: string;
}

// Asset Management (Ompreng)
export interface Asset extends DBEntity {
  assetNumber: string;
  name: string;
  type: 'ompreng' | 'container' | 'vehicle' | 'equipment';
  description: string;
  qrCode: string;
  status: 'Tersedia' | 'Keluar' | 'Kembali' | 'Belum Kembali' | 'Hilang' | 'Rusak';
  currentLocation: string;
  ownerEntityId: string;
  ownerEntityType: 'koperasi' | 'dapur';
  productId: string;
}

export interface AssetMovement extends DBEntity {
  assetId: string;
  movementType: 'checkout' | 'checkin' | 'transfer';
  fromEntityId: string;
  fromEntityType: 'koperasi' | 'dapur' | 'sekolah';
  toEntityId: string;
  toEntityType: 'koperasi' | 'dapur' | 'sekolah';
  movementDate: Date;
  expectedReturnDate?: Date;
  actualReturnDate?: Date;
  status: 'active' | 'returned' | 'overdue' | 'lost';
  purpose: string;
  handedOverBy: string;
  receivedBy: string;
  notes?: string;
  qrScanLog: {
    scanTime: Date;
    scannedBy: string;
    location: string;
    action: 'checkout' | 'checkin' | 'verify';
  }[];
}

// Stock Movement Log
export interface StockMovement extends DBEntity {
  productId: string;
  warehouseId: string;
  movementType: 'in' | 'out' | 'transfer' | 'adjustment';
  quantity: number;
  unit: string;
  referenceType: 'PO' | 'SO' | 'PRODUCTION' | 'TRANSFER' | 'ADJUSTMENT' | 'GRN';
  referenceId: string;
  notes?: string;
  batchNumber?: string;
  expiryDate?: Date;
}

// Notification Templates
export interface NotificationTemplate extends DBEntity {
  code: string;
  name: string;
  channel: 'whatsapp' | 'email' | 'sms';
  triggerEvent: string;
  template: string;
  variables: string[];
  isActive: boolean;
}

// Notification Log
export interface NotificationLog extends DBEntity {
  templateId: string;
  recipient: string;
  channel: 'whatsapp' | 'email' | 'sms';
  message: string;
  status: 'pending' | 'sent' | 'delivered' | 'failed';
  sentDate?: Date;
  deliveredDate?: Date;
  errorMessage?: string;
  relatedEntityType: string;
  relatedEntityId: string;
}

// System Configuration
export interface SystemConfig extends DBEntity {
  key: string;
  value: string;
  description: string;
  category: string;
}

