export interface BaseEntity {
  id: string;
  createdBy: string;
  updatedAt: string;
}

export interface StatusHistory {
  status: string;
  by: string;
  date: string;
  note?: string;
}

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
  statusHistory: StatusHistory[];
  isActive?: boolean;
  targetEntityType?: string;
  entityType?: string;
  sourceType?: string;
  sentToDapurAt?: string;
  receivedByDapurAt?: string;
  _id?: string;
}

export interface Invoice extends BaseEntity {
  invoiceNumber: string;
  date: string;
  customerId: string;
  customerName: string;
  items: InvoiceItem[];
  total: number;
  status: string;
  statusHistory: StatusHistory[];
  sourceType?: string;
}

export interface ARAPRecord {
  entityType: string;
  updatedAt: string;
  createdBy: string;
  statusHistory: StatusHistory[];
  paymentDate?: string;
}
