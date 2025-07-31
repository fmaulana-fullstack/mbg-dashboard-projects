export interface BaseStatusHistory {
  status: string;
  by: string;
}

export interface SalesStatusHistory extends BaseStatusHistory {
  date: string;
  note?: string;
}

export interface InvoiceStatusHistory extends BaseStatusHistory {
  at: string;
  notes: string;
}

export interface SalesOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  deliveredQuantity: number;
}

export interface SalesOrder {
  id: string;
  soNumber: string;
  prNumber?: string;
  orderDate: string;
  requestDate?: string;
  deliveryDate: string;
  requiredDate?: string;
  customerId: string;
  customerName: string;
  items: SalesOrderItem[];
  total: number;
  status: string;
  statusHistory: SalesStatusHistory[];
  createdBy: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  customerId: string;
  customerName: string;
  items: InvoiceItem[];
  total: number;
  status: string;
  statusHistory: InvoiceStatusHistory[];
  createdBy: string;
  updatedAt: string;
}

export interface InvoiceItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}
