import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

export interface CustomerOrderItem {
  productId: string;
  productName: string;
  jumlahPorsi: number;
  nilaiPorsi: number;
  total: number;
  unit: string;
  notes?: string;
}

export interface CustomerOrder {
  _id?: string;
  orderNumber: string;
  sekolahId: string;
  sekolahName: string;
  orderDate: string;
  deliveryDate: string;
  status: 'draft' | 'confirmed' | 'completed' | 'cancelled';
  items: CustomerOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;
  entityId: string;
  entityType: string;
  entityName: string;
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
  isActive: boolean;
}

export interface CreateCustomerOrderData {
  sekolahId: string;
  orderDate: string;
  deliveryDate: string;
  items: CustomerOrderItem[];
  deliveryAddress: string;
  notes?: string;
  taxPercent?: number;
}

export interface UpdateCustomerOrderData extends Partial<CreateCustomerOrderData> {
  status?: string;
}

// Get all customer orders
export async function getCustomerOrders(): Promise<CustomerOrder[]> {
  const res = await fetch(`${API_BASE_URL}/customerOrders`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  const response = await res.json();
  
  // Handle both response formats:
  // 1. Direct array response (legacy)
  // 2. Wrapped response: { success: true, data: [...], count: ..., message: ... }
  if (Array.isArray(response)) {
    return response;
  } else if (response && typeof response === 'object' && response.success && Array.isArray(response.data)) {
    return response.data;
  } else {
    return [];
  }
}

// Get customer order by ID
export async function getCustomerOrderById(id: string): Promise<CustomerOrder> {
  const res = await fetch(`${API_BASE_URL}/customerOrders/${id}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

// Create new customer order
export async function createCustomerOrder(data: CreateCustomerOrderData): Promise<CustomerOrder> {
  const res = await fetch(`${API_BASE_URL}/customerOrders`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Update customer order
export async function updateCustomerOrder(id: string, data: UpdateCustomerOrderData): Promise<CustomerOrder> {
  const res = await fetch(`${API_BASE_URL}/customerOrders/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  return res.json();
}

// Delete customer order
export async function deleteCustomerOrder(id: string): Promise<void> {
  await fetch(`${API_BASE_URL}/customerOrders/${id}`, { 
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
} 