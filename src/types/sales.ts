// src/types/sales.ts

export interface BaseEntity {
  id?: string;
  _id?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BaseStatusHistory {
  status: string;
  by: string;
  date?: string;
  note?: string;
  at?: string;
  notes?: string;
}

export type SalesStatusHistory = BaseStatusHistory;
export type InvoiceStatusHistory = BaseStatusHistory;
export type StatusHistory = BaseStatusHistory;

export interface BaseItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface SalesOrderItem extends BaseItem {
  deliveredQuantity: number;
}

export interface InvoiceItem extends BaseItem {}

export interface SalesOrder extends BaseEntity {
  _id?: string;
  soNumber: string;
  prNumber?: string;
  orderDate: string;
  requestDate?: string;
  deliveryDate: string;
  requiredDate?: string;
  customerId?: string;
  customerName?: string;
  items: SalesOrderItem[];
  total: number;
  status: string;
  statusHistory?: SalesStatusHistory[];
  isActive?: boolean;
  targetEntityType?: string;
  targetEntityName?: string;
  entityType?: string;
  entityName?: string;
  entityId?: string;
  sourceType?: string;
  supplierId?: string;
  supplierName?: string;
  sentToDapurAt?: string;
  receivedByDapurAt?: string;
  subtotal?: number;
  tax?: number;
  sourcePOId?: string;
  deliveryAddress?: string;
  [key: string]: any; // Allow any additional properties
}

export interface Invoice extends BaseEntity {
  _id?: string;
  invoiceNumber: string;
  date?: string;
  invoiceDate?: string;
  dueDate?: string;
  customerId?: string;
  customerName?: string;
  items: InvoiceItem[];
  total: number;
  status: string;
  statusHistory?: InvoiceStatusHistory[];
  sourceType?: string;
  entityId?: string;
  entityType?: string;
  targetEntityType?: string;
  targetEntityName?: string;
  tax?: number;
  [key: string]: any; // Allow any additional properties
}

export interface ARAPRecord {
  entityType: string;
  updatedAt: string;
  createdBy: string;
  statusHistory?: SalesStatusHistory[];
  paymentDate?: string;
}
