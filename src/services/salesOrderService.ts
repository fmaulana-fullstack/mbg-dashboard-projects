import { api } from './apiClient';

export interface SalesOrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  deliveredQuantity: number;
  notes?: string;
}

export interface SalesOrder {
  _id?: string;
  soNumber: string;
  orderDate: string;
  deliveryDate: string;
  status: 'draft' | 'approved' | 'converted_to_invoice' | 'completed' | 'cancelled';
  items: SalesOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes?: string;
  
  // Entity data
  entityId: string;
  entityType: string;
  entityName: string;
  
  // Target entity data
  targetEntityId: string;
  targetEntityType: string;
  targetEntityName: string;
  
  // Supplier data
  supplierId?: string;
  supplierName?: string;
  
  // Relations
  sourcePOId?: string;
  convertedToInvoiceId?: string;
  
  // Timestamps
  createdAt: string;
  updatedAt?: string;
  createdBy: string;
  
  // Status history
  statusHistory?: Array<{
    status: string;
    by: string;
    at: string;
    notes: string;
  }>;
  
  isActive: boolean;
}

export interface CreateSalesOrderData {
  orderDate: string;
  deliveryDate: string;
  items: SalesOrderItem[];
  deliveryAddress: string;
  notes?: string;
  targetEntityId: string;
  targetEntityType: string;
  targetEntityName: string;
  supplierId?: string;
  supplierName?: string;
  sourcePOId?: string;
}

export interface UpdateSalesOrderData extends Partial<CreateSalesOrderData> {
  status?: string;
}

// Get all sales orders with realtime data
export async function getSalesOrders(): Promise<SalesOrder[]> {
  try {
    const response = await api.get<any>('/salesOrders');
    
    // Handle various response formats
    let salesOrders: SalesOrder[];
    if (response && response.data && Array.isArray(response.data)) {
      salesOrders = response.data;
    } else if (response && Array.isArray(response)) {
      salesOrders = response;
    } else if (response && response.success && Array.isArray(response.data)) {
      salesOrders = response.data;
    } else {
      console.error('Invalid sales orders response format:', response);
      return [];
    }
    
    console.log('Sales orders loaded:', salesOrders.length);
    return salesOrders;
  } catch (error) {
    console.error('Error fetching sales orders:', error);
    throw error;
  }
}

// Get sales order by ID
export async function getSalesOrderById(id: string): Promise<SalesOrder> {
  try {
    const response = await api.get<any>(`/salesOrders/${id}`);
    
    let salesOrder: SalesOrder;
    if (response && response.data) {
      salesOrder = response.data;
    } else if (response && response._id) {
      salesOrder = response;
    } else {
      throw new Error('Invalid sales order response format');
    }
    
    return salesOrder;
  } catch (error) {
    console.error('Error fetching sales order:', error);
    throw error;
  }
}

// Create new sales order
export async function createSalesOrder(data: CreateSalesOrderData): Promise<SalesOrder> {
  try {
    const response = await api.post<any>('/salesOrders', data);
    
    let salesOrder: SalesOrder;
    if (response && response.data) {
      salesOrder = response.data;
    } else if (response && response._id) {
      salesOrder = response;
    } else {
      throw new Error('Invalid sales order creation response format');
    }
    
    return salesOrder;
  } catch (error) {
    console.error('Error creating sales order:', error);
    throw error;
  }
}

// Update sales order
export async function updateSalesOrder(id: string, data: UpdateSalesOrderData): Promise<SalesOrder> {
  try {
    const response = await api.put<any>(`/salesOrders/${id}`, data);
    
    let salesOrder: SalesOrder;
    if (response && response.data) {
      salesOrder = response.data;
    } else if (response && response._id) {
      salesOrder = response;
    } else {
      throw new Error('Invalid sales order update response format');
    }
    
    return salesOrder;
  } catch (error) {
    console.error('Error updating sales order:', error);
    throw error;
  }
}

// Delete sales order
export async function deleteSalesOrder(id: string): Promise<void> {
  try {
    await api.delete(`/salesOrders/${id}`);
  } catch (error) {
    console.error('Error deleting sales order:', error);
    throw error;
  }
}

// Generate invoice from sales order
export async function generateInvoiceFromSO(soId: string, notes?: string): Promise<any> {
  try {
    const response = await api.post<any>(`/salesOrders/generate-invoice-from-so/${soId}`, {
      notes: notes || 'Invoice generated from SO'
    });
    
    let result: any;
    if (response && response.data) {
      result = response.data;
    } else if (response && response.invoice) {
      result = response;
    } else {
      throw new Error('Invalid invoice generation response format');
    }
    
    return result;
  } catch (error) {
    console.error('Error generating invoice from SO:', error);
    throw error;
  }
}

// Generate sales order from purchase order
export async function generateSOFromPO(poId: string, data: any): Promise<SalesOrder> {
  try {
    const response = await api.post<any>(`/salesOrders/generate-from-po/${poId}`, data);
    
    let salesOrder: SalesOrder;
    if (response && response.data) {
      salesOrder = response.data;
    } else if (response && response._id) {
      salesOrder = response;
    } else {
      throw new Error('Invalid SO generation response format');
    }
    
    return salesOrder;
  } catch (error) {
    console.error('Error generating SO from PO:', error);
    throw error;
  }
}

// Get sales orders by entity (for filtering)
export async function getSalesOrdersByEntity(entityId: string, entityType: string): Promise<SalesOrder[]> {
  try {
    const response = await api.get<any>(`/salesOrders?entityId=${entityId}&entityType=${entityType}`);
    
    let salesOrders: SalesOrder[];
    if (response && response.data && Array.isArray(response.data)) {
      salesOrders = response.data;
    } else if (response && Array.isArray(response)) {
      salesOrders = response;
    } else {
      return [];
    }
    
    return salesOrders;
  } catch (error) {
    console.error('Error fetching sales orders by entity:', error);
    throw error;
  }
}

// Get sales orders by status
export async function getSalesOrdersByStatus(status: string): Promise<SalesOrder[]> {
  try {
    const response = await api.get<any>(`/salesOrders?status=${status}`);
    
    let salesOrders: SalesOrder[];
    if (response && response.data && Array.isArray(response.data)) {
      salesOrders = response.data;
    } else if (response && Array.isArray(response)) {
      salesOrders = response;
    } else {
      return [];
    }
    
    return salesOrders;
  } catch (error) {
    console.error('Error fetching sales orders by status:', error);
    throw error;
  }
} 