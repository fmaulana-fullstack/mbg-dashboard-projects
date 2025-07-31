import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

// Invoice Return Service - handles supplier returns (FK rev) and customer returns (credit notes)

// Types for TypeScript
export interface InvoiceReturnItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discount?: number;
  tax?: number;
  subTotal: number;
  reason?: string;
  notes?: string;
}

export interface InvoiceReturn {
  _id?: string;
  returnNumber?: string;
  originalInvoiceId: string;
  originalInvoiceNumber: string;
  returnType: 'supplier' | 'customer'; // supplier = FK rev, customer = credit note
  partnerId: string;
  partnerName: string;
  returnItems: InvoiceReturnItem[];
  status?: string;
  returnDate?: Date;
  approvedDate?: Date;
  completedDate?: Date;
  totalAmount?: number;
  totalTax?: number;
  totalDiscount?: number;
  grandTotal?: number;
  reason?: string;
  notes?: string;
  attachments?: string[];
  stockReturnId?: string;
}

// Get all invoice returns with pagination and filtering
export async function getInvoiceReturns(params?: {
  status?: string;
  returnType?: string;
  partnerId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) {
  // Convert params to query string
  const queryParams = params 
    ? '?' + new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]).toString() 
    : '';
    
  const res = await fetch(`${API_BASE_URL}/invoiceReturns${queryParams}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

// Get invoice return by ID
export async function getInvoiceReturnById(id: string) {
  const res = await fetch(`${API_BASE_URL}/invoiceReturns/${id}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
};

// Create new invoice return
export async function createInvoiceReturn(returnData: InvoiceReturn) {
  const res = await fetch(`${API_BASE_URL}/invoiceReturns`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(returnData)
  });
  return res.json();
}

// Update invoice return
export async function updateInvoiceReturn(id: string, updateData: Partial<InvoiceReturn>) {
  const res = await fetch(`${API_BASE_URL}/invoiceReturns/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData)
  });
  return res.json();
}

// Process invoice return (change status)
export async function processInvoiceReturn(id: string, status: 'pending' | 'approved' | 'completed' | 'cancelled') {
  const res = await fetch(`${API_BASE_URL}/invoiceReturns/${id}/process`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status })
  });
  return res.json();
}

// Create a Supplier Return (FK rev / Faktur Retur)
export async function createSupplierReturn(returnData: Omit<InvoiceReturn, 'returnType'>) {
  return createInvoiceReturn({
    ...returnData,
    returnType: 'supplier'
  });
}

// Create a Customer Return (Credit Note)
export async function createCustomerReturn(returnData: Omit<InvoiceReturn, 'returnType'>) {
  return createInvoiceReturn({
    ...returnData,
    returnType: 'customer'
  });
}
