import { api } from './apiClient';

export interface Invoice {
  _id: string;
  invoiceNumber: string;
  entityId: string;
  entityType: string;
  entityName?: string;
  invoiceDate: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled' | 'goods_sent';
  items: {
    productId: string;
    productName?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
    deliveredQuantity: number;
    notes?: string;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress?: string;
  notes?: string;
  sourcePOId?: string;
  targetEntityId?: string;
  targetEntityType?: string;
  targetEntityName?: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  isActive: boolean;
  statusHistory?: {
    status: string;
    by: string;
    at: string;
    notes: string;
  }[];
}

export async function getInvoices(): Promise<Invoice[]> {
  try {
    const response = await api.get<Invoice[]>('/invoices');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('InvoiceService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching invoices:', error);
    throw new Error('Failed to fetch invoices. Please try again.');
  }
}

export async function getInvoiceById(id: string): Promise<Invoice> {
  try {
    const response = await api.get<Invoice>(`/invoices/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Invoice not found');
    }
  } catch (error) {
    console.error('Error fetching invoice by ID:', error);
    throw new Error('Failed to fetch invoice details. Please try again.');
  }
}

export async function createInvoice(data: Partial<Invoice>): Promise<Invoice> {
  try {
    const response = await api.post<Invoice>('/invoices', data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create invoice - invalid response');
    }
  } catch (error) {
    console.error('Error creating invoice:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create invoice. Please try again.');
  }
}

export async function updateInvoice(id: string, data: Partial<Invoice>): Promise<Invoice> {
  try {
    const response = await api.put<Invoice>(`/invoices/${id}`, data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update invoice - invalid response');
    }
  } catch (error) {
    console.error('Error updating invoice:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update invoice. Please try again.');
  }
}

export async function deleteInvoice(id: string): Promise<boolean> {
  try {
    // Backend returns 204 (no content) for successful delete
    await api.delete<any>(`/invoices/${id}`);
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error) {
    console.error('Error deleting invoice:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete invoice. Please try again.');
  }
}

export async function markInvoiceAsPaid(id: string): Promise<Invoice> {
  try {
    const response = await api.post<any>(`/invoices/${id}/mark-as-paid`, {});
    
    // Handle different response formats from backend
    if (response && response.invoice && response.invoice._id) {
      // Backend returns { message: "...", invoice: {...} }
      return response.invoice as Invoice;
    } else if (response && response._id) {
      // Direct invoice response
      return response as Invoice;
    } else {
      console.error('Invalid response format for markInvoiceAsPaid:', response);
      throw new Error('Failed to mark invoice as paid - invalid response format');
    }
  } catch (error) {
    console.error('Error marking invoice as paid:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to mark invoice as paid. Please try again.');
  }
}

export async function generateInvoiceFromPO(poId: string): Promise<{ invoice: Invoice; purchaseOrder: any }> {
  try {
    const response = await api.post<{ invoice: Invoice; purchaseOrder: any }>(`/invoices/generate-from-po/${poId}`, {});
    
    if (response && response.invoice && response.invoice._id) {
      return response;
    } else {
      throw new Error('Failed to generate invoice from PO - invalid response');
    }
  } catch (error) {
    console.error('Error generating invoice from PO:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to generate invoice from PO. Please try again.');
  }
}

export async function testInvoices(): Promise<any> {
  try {
    const response = await api.get<any>('/invoices/test-auth');
    return response;
  } catch (error) {
    console.error('Error testing invoices:', error);
    throw new Error('Failed to test invoices. Please try again.');
  }
}

export async function testRegularInvoices(): Promise<any> {
  try {
    const response = await api.get<any>('/invoices');
    console.log('🔍 InvoiceService: Regular invoices count:', Array.isArray(response) ? response.length : 'Not array');
    return response;
  } catch (error) {
    console.error('Error testing regular invoices:', error);
    throw new Error('Failed to test regular invoices. Please try again.');
  }
}

export async function debugInvoices(): Promise<any> {
  try {
    const response = await api.get<any>('/invoices/debug');
    return response;
  } catch (error) {
    console.error('Error debugging invoices:', error);
    throw new Error('Failed to debug invoices. Please try again.');
  }
} 