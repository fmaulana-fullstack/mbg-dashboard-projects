
// Entitas Organisasi untuk MBG ERP System
export interface DBEntity {
  _id?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isActive: boolean;
}

// Koperasi Entity  
export interface Koperasi extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  director: string;
  description?: string;
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
  bankAccount?: string;
  accountName?: string;
  bankName?: string;
}

// Dapur Entity
export interface Dapur extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  koperasiId: string;
  managerId: string;
  capacity: number;
  operationalHours: string;
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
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

// Sekolah Entity
export interface Sekolah extends DBEntity {
  code: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  principalName: string;
  studentCount: number;
  koperasiId: string;
  dapurId: string;
  deliverySchedule: {
    day: string;
    time: string;
  }[];
  // Entity isolation fields
  entityId: string;
  entityType: 'koperasi' | 'dapur' | 'supplier' | 'sekolah';
  entityName?: string;
}

// User Management
export interface SystemUser extends DBEntity {
  email: string;
  password: string; // hashed
  name: string;
  role: 'supplier' | 'koperasi' | 'dapur' | 'sekolah' | 'superadmin' | 'operasional';
  entityId: string;
  entityName: string;
  parentEntityId?: string;
  permissions: string[];
  lastLogin?: Date;
}

