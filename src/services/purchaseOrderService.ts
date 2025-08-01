import { PurchaseOrder } from '@/lib/db';
import { api } from './apiClient';

export async function getPurchaseOrders(): Promise<PurchaseOrder[]> {
  try {
    const response = await api.get<any>('/purchaseOrders');

    // Backend returns { success: true, data: purchaseOrders, count: number, message: string }
    if (response && response.success && Array.isArray(response.data)) {
      console.log(
        'PurchaseOrderService: Successfully loaded',
        response.data,
        'purchase orders'
      );
      return response.data;
    } else if (Array.isArray(response)) {
      // Fallback for direct array response
      console.log(
        'PurchaseOrderService: Direct array response, loaded',
        response,
        'purchase orders'
      );
      return response;
    } else {
      console.warn(
        'PurchaseOrderService: Unexpected response format:',
        response
      );
      return [];
    }
  } catch (error) {
    console.error('Error fetching purchase orders:', error);
    throw new Error('Failed to fetch purchase orders. Please try again.');
  }
}

export async function getPurchaseOrderById(id: string): Promise<PurchaseOrder> {
  try {
    const response = await api.get<PurchaseOrder>(`/purchaseOrders/${id}`);

    if (response && response._id) {
      return response;
    } else {
      throw new Error('Purchase order not found');
    }
  } catch (error) {
    console.error('Error fetching purchase order by ID:', error);
    throw new Error(
      'Failed to fetch purchase order details. Please try again.'
    );
  }
}

export async function createPurchaseOrder(
  data: Omit<PurchaseOrder, '_id'>
): Promise<PurchaseOrder> {
  try {
    const response = await api.post<any>('/purchaseOrders', data);

    // Handle different response formats from backend
    let purchaseOrder: PurchaseOrder;

    if (response && response.purchaseOrder) {
      // Direct response format
      purchaseOrder = response.purchaseOrder;
    } else if (response && response.data && response.data.purchaseOrder) {
      // Wrapped response format from middleware
      purchaseOrder = response.data.purchaseOrder;
    } else if (response && response._id) {
      // Direct PurchaseOrder object
      purchaseOrder = response;
    } else {
      throw new Error(
        'Failed to create purchase order - invalid response format'
      );
    }

    if (purchaseOrder && purchaseOrder._id) {
      return purchaseOrder;
    } else {
      throw new Error(
        'Failed to create purchase order - invalid purchase order data'
      );
    }
  } catch (error) {
    console.error('Error creating purchase order:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create purchase order. Please try again.');
  }
}

export async function updatePurchaseOrder(
  id: string,
  data: Partial<PurchaseOrder>
): Promise<PurchaseOrder> {
  try {
    const response = await api.put<any>(`/purchaseOrders/${id}`, data);

    // Handle different response formats from backend
    let purchaseOrder: PurchaseOrder;

    if (response && response.purchaseOrder) {
      // Direct response format
      purchaseOrder = response.purchaseOrder;
    } else if (response && response.data && response.data.purchaseOrder) {
      // Wrapped response format from middleware
      purchaseOrder = response.data.purchaseOrder;
    } else if (response && response._id) {
      // Direct PurchaseOrder object
      purchaseOrder = response;
    } else {
      throw new Error(
        'Failed to update purchase order - invalid response format'
      );
    }

    if (purchaseOrder && purchaseOrder._id) {
      return purchaseOrder;
    } else {
      throw new Error(
        'Failed to update purchase order - invalid purchase order data'
      );
    }
  } catch (error) {
    console.error('Error updating purchase order:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update purchase order. Please try again.');
  }
}

export async function deletePurchaseOrder(id: string): Promise<boolean> {
  try {
    // Backend returns 204 (no content) for successful delete
    const response = await api.delete<any>(`/purchaseOrders/${id}`);

    // Check if response status is 204 (successful delete with no content)
    if (response.status === 204) {
      return true;
    }

    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error: any) {
    console.error('Error deleting purchase order:', error);

    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('Purchase order not found');
    }
    if (error.response?.status === 403) {
      throw new Error(
        'Access denied: You can only delete your own purchase orders'
      );
    }
    if (error.response?.status === 500) {
      throw new Error('Server error occurred while deleting purchase order');
    }

    // Generic error
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete purchase order. Please try again.');
  }
}

export async function sendToKoperasi(
  poId: string,
  koperasiEntityId: string
): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/send-to-koperasi`,
      { koperasiEntityId }
    );
    return response;
  } catch (error) {
    console.error('Error sending PO to koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to send PO to koperasi. Please try again.');
  }
}

export async function approveAndSendToKoperasi(
  poId: string,
  koperasiEntityId: string
): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/approve-and-send-to-koperasi`,
      { koperasiEntityId }
    );
    return response;
  } catch (error) {
    console.error('Error approving and sending PO to koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(
      'Failed to approve and send PO to koperasi. Please try again.'
    );
  }
}

export async function markPOAsReceived(poId: string): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/mark-as-received`,
      {}
    );
    return response;
  } catch (error) {
    console.error('Error marking PO as received:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to mark PO as received. Please try again.');
  }
}

export async function receiveByKoperasi(
  poId: string,
  notes?: string
): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/receive-by-koperasi`,
      {
        notes: notes || 'PO diterima oleh koperasi operasional',
      }
    );
    return response;
  } catch (error) {
    console.error('Error receiving PO by koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to receive PO by koperasi. Please try again.');
  }
}

export async function receiveBySupplier(
  poId: string,
  notes?: string,
  confirmItems?: any[]
): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/receive-by-supplier`,
      {
        notes: notes || 'PO dikonfirmasi oleh supplier',
        confirmItems: confirmItems,
      }
    );
    return response;
  } catch (error) {
    console.error('Error receiving PO by supplier:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to receive PO by supplier. Please try again.');
  }
}

export async function autoConvertPOtoSO(): Promise<any> {
  try {
    const response = await api.post<any>(
      '/purchaseOrders/auto-convert-to-so',
      {}
    );
    return response;
  } catch (error) {
    console.error('Error auto-converting PO to SO:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to auto-convert PO to SO. Please try again.');
  }
}

export async function generateAPFromPO(poId: string): Promise<any> {
  try {
    const response = await api.post<any>(
      `/purchaseOrders/${poId}/generate-ap`,
      {}
    );
    return response;
  } catch (error) {
    console.error('Error generating AP from PO:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to generate AP from PO. Please try again.');
  }
}
