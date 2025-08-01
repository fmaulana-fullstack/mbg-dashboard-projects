import { Supplier } from '@/lib/db';
import { api } from './apiClient';

export async function getSuppliers(): Promise<Supplier[]> {
  try {
    const response = await api.get<Supplier[]>('/suppliers');

    if (Array.isArray(response)) {
      return response;
    } else {
      console.log('SupplierService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('SupplierService: Error fetching suppliers:', error);
    throw new Error('Failed to fetch suppliers. Please try again.');
  }
}

export async function getSupplierById(id: string): Promise<Supplier> {
  try {
    const response = await api.get<Supplier>(`/suppliers/${id}`);

    if (response && response._id) {
      return response;
    } else {
      throw new Error('Supplier not found');
    }
  } catch (error) {
    console.error('Error fetching supplier by ID:', error);
    throw new Error('Failed to fetch supplier details. Please try again.');
  }
}

export async function createSupplier(
  data: Omit<Supplier, '_id'>
): Promise<Supplier> {
  try {
    const response = await api.post<Supplier>('/suppliers', data);

    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create supplier - invalid response');
    }
  } catch (error) {
    console.error('Error creating supplier:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create supplier. Please try again.');
  }
}

export async function updateSupplier(
  id: string,
  data: Partial<Supplier>
): Promise<Supplier> {
  try {
    const response = await api.put<Supplier>(`/suppliers/${id}`, data);

    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update supplier - invalid response');
    }
  } catch (error) {
    console.error('Error updating supplier:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update supplier. Please try again.');
  }
}

export async function deleteSupplier(id: string): Promise<boolean> {
  try {
    const response = await api.delete<any>(`/suppliers/${id}`);

    // apiClient already extracts data.data, so response is the actual data
    // For delete operations, we just need to check if the request was successful
    // If we reach here, it means the request was successful (no error thrown)
    return true;
  } catch (error) {
    console.error('Error deleting supplier:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete supplier. Please try again.');
  }
}

export async function searchSuppliers(query: string): Promise<Supplier[]> {
  try {
    const response = await api.get<Supplier[]>(
      `/suppliers?search=${encodeURIComponent(query)}`
    );

    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn(
        'SupplierService: Unexpected search response format:',
        response
      );
      return [];
    }
  } catch (error) {
    console.error('Error searching suppliers:', error);
    throw new Error('Failed to search suppliers. Please try again.');
  }
}

export interface SupplierPO {
  _id?: string;
  poNumber: string;
  orderDate: string;
  expectedDate: string;
  status:
    | 'draft'
    | 'approved'
    | 'sent_to_koperasi'
    | 'received_by_koperasi'
    | 'sent_to_supplier'
    | 'confirmed'
    | 'completed'
    | 'cancelled';
  items: SupplierPOItem[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;

  // Entity data
  entityId: string;
  entityType: string;
  entityName: string;

  // Supplier data
  supplierEntityId: string;
  supplierEntityType: string;
  supplierEntityName: string;

  // Timestamps
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
  sentToSupplierAt?: string;
  confirmedBySupplierAt?: string;

  // Status history
  statusHistory?: Array<{
    status: string;
    by: string;
    at: string;
    notes: string;
  }>;

  isActive: boolean;
}

export interface SupplierPOItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  confirmedQuantity?: number;
  confirmedUnitPrice?: number;
  confirmedTotalPrice?: number;
  notes?: string;
}

export interface ConfirmPOData {
  notes?: string;
  confirmItems: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>;
}

// Get all POs for supplier with realtime data
export async function getSupplierPOs(): Promise<SupplierPO[]> {
  try {
    const response = await api.get<any>('/purchaseOrders');

    // Handle various response formats
    let pos: SupplierPO[];
    if (response && response.data && Array.isArray(response.data)) {
      pos = response.data;
    } else if (response && Array.isArray(response)) {
      pos = response;
    } else if (response && response.success && Array.isArray(response.data)) {
      pos = response.data;
    } else {
      console.error('Invalid supplier POs response format:', response);
      return [];
    }

    console.log('Supplier POs loaded:', pos.length);
    return pos;
  } catch (error) {
    console.error('Error fetching supplier POs:', error);
    throw error;
  }
}

// Get PO by ID
export async function getSupplierPOById(id: string): Promise<SupplierPO> {
  try {
    const response = await api.get<any>(`/purchaseOrders/${id}`);

    let po: SupplierPO;
    if (response && response.data) {
      po = response.data;
    } else if (response && response._id) {
      po = response;
    } else {
      throw new Error('Invalid supplier PO response format');
    }

    return po;
  } catch (error) {
    console.error('Error fetching supplier PO:', error);
    throw error;
  }
}

// Receive and confirm PO
export async function receivePO(
  id: string,
  data: ConfirmPOData
): Promise<SupplierPO> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${id}/receive-by-supplier`,
      data
    );

    let po: SupplierPO;
    if (response && response.data) {
      po = response.data;
    } else if (response && response.purchaseOrder) {
      po = response.purchaseOrder;
    } else {
      throw new Error('Invalid PO receive response format');
    }

    return po;
  } catch (error) {
    console.error('Error receiving PO:', error);
    throw error;
  }
}

// Get POs by status
export async function getSupplierPOsByStatus(
  status: string
): Promise<SupplierPO[]> {
  try {
    const response = await api.get<any>(`/purchaseOrders?status=${status}`);

    let pos: SupplierPO[];
    if (response && response.data && Array.isArray(response.data)) {
      pos = response.data;
    } else if (response && Array.isArray(response)) {
      pos = response;
    } else {
      return [];
    }

    return pos;
  } catch (error) {
    console.error('Error fetching supplier POs by status:', error);
    throw error;
  }
}

// Get pending POs (sent_to_supplier status)
export async function getPendingPOs(): Promise<SupplierPO[]> {
  return getSupplierPOsByStatus('sent_to_supplier');
}

// Get confirmed POs
export async function getConfirmedPOs(): Promise<SupplierPO[]> {
  return getSupplierPOsByStatus('confirmed');
}

// Get all POs with real-time updates
export async function getSupplierPOsRealtime(): Promise<SupplierPO[]> {
  try {
    const response = await api.get<any>('/purchaseOrders', {
      headers: {
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    });

    let pos: SupplierPO[];
    if (response && response.data && Array.isArray(response.data)) {
      pos = response.data;
    } else if (response && Array.isArray(response)) {
      pos = response;
    } else {
      return [];
    }

    console.log('Supplier POs realtime loaded:', pos.length);
    return pos;
  } catch (error) {
    console.error('Error fetching supplier POs realtime:', error);
    throw error;
  }
}
