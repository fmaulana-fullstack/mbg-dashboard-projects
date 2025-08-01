import { PurchaseRequest } from '@/lib/db';
import { api } from './apiClient';

export async function getPurchaseRequests(): Promise<PurchaseRequest[]> {
  try {
    console.log('PurchaseRequestService: Starting getPurchaseRequests...');
    const response = await api.get<any>('/purchaseRequests');
    
    console.log('PurchaseRequestService: getPurchaseRequests response:', response);
    console.log('PurchaseRequestService: Response type:', typeof response);
    console.log('PurchaseRequestService: Response keys:', Object.keys(response || {}));
    
    // Backend returns { success: true, data: purchaseRequests, count: number, message: string }
    if (response && response.success && Array.isArray(response.data)) {
      console.log('PurchaseRequestService: Successfully loaded', response.data.length, 'purchase requests');
      console.log('PurchaseRequestService: First PR:', response.data[0]);
      return response.data;
    } else if (Array.isArray(response)) {
      // Fallback for direct array response
      console.log('PurchaseRequestService: Direct array response, loaded', response.length, 'purchase requests');
      return response;
    } else {
      console.warn('PurchaseRequestService: Unexpected response format:', response);
      console.warn('PurchaseRequestService: Response structure:', {
        hasResponse: !!response,
        hasSuccess: response?.success,
        hasData: !!response?.data,
        dataIsArray: Array.isArray(response?.data),
        dataLength: response?.data?.length
      });
      return [];
    }
  } catch (error) {
    console.error('Error fetching purchase requests:', error);
    throw new Error('Failed to fetch purchase requests. Please try again.');
  }
}

export async function getPurchaseRequestById(id: string): Promise<PurchaseRequest> {
  try {
    const response = await api.get<PurchaseRequest>(`/purchaseRequests/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Purchase request not found');
    }
  } catch (error) {
    console.error('Error fetching purchase request by ID:', error);
    throw new Error('Failed to fetch purchase request details. Please try again.');
  }
}

export async function createPurchaseRequest(data: Omit<PurchaseRequest, '_id'>): Promise<PurchaseRequest> {
  try {
    console.log('PurchaseRequestService: Creating PR with data:', data);
    const response = await api.post<any>('/purchaseRequests', data);
    
    console.log('PurchaseRequestService: Backend response:', response);
    
    // Handle different response formats from backend
    let purchaseRequest: PurchaseRequest;
    
    // standardizeListMiddleware converts single object to { success: true, data: object, message: "Success" }
    if (response && response.success && response.data && response.data._id) {
      // Standardized response format from middleware
      purchaseRequest = response.data;
    } else if (response && response.purchaseRequest) {
      // Direct response format
      purchaseRequest = response.purchaseRequest;
    } else if (response && response.data && response.data.purchaseRequest) {
      // Wrapped response format from middleware
      purchaseRequest = response.data.purchaseRequest;
    } else if (response && response._id) {
      // Direct PurchaseRequest object (backend returns item directly)
      purchaseRequest = response;
    } else {
      console.error('PurchaseRequestService: Invalid response format:', response);
      throw new Error('Failed to create purchase request - invalid response format');
    }
    
    if (purchaseRequest && purchaseRequest._id) {
      console.log('PurchaseRequestService: PR created successfully:', purchaseRequest._id);
      return purchaseRequest;
    } else {
      console.error('PurchaseRequestService: Invalid purchase request data:', purchaseRequest);
      throw new Error('Failed to create purchase request - invalid purchase request data');
    }
  } catch (error) {
    console.error('Error creating purchase request:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create purchase request. Please try again.');
  }
}

export async function updatePurchaseRequest(id: string, data: Partial<PurchaseRequest>): Promise<PurchaseRequest> {
  try {
    const response = await api.put<any>(`/purchaseRequests/${id}`, data);
    
    // Handle different response formats from backend
    let purchaseRequest: PurchaseRequest;
    
    if (response && response.purchaseRequest) {
      // Direct response format
      purchaseRequest = response.purchaseRequest;
    } else if (response && response.data && response.data.purchaseRequest) {
      // Wrapped response format from middleware
      purchaseRequest = response.data.purchaseRequest;
    } else if (response && response._id) {
      // Direct PurchaseRequest object
      purchaseRequest = response;
    } else {
      throw new Error('Failed to update purchase request - invalid response format');
    }
    
    if (purchaseRequest && purchaseRequest._id) {
      return purchaseRequest;
    } else {
      throw new Error('Failed to update purchase request - invalid purchase request data');
    }
  } catch (error) {
    console.error('Error updating purchase request:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update purchase request. Please try again.');
  }
}

export async function deletePurchaseRequest(id: string): Promise<boolean> {
  try {
    // Backend returns 204 (no content) for successful delete
    const response = await api.delete<any>(`/purchaseRequests/${id}`);
    
    // Check if response status is 204 (successful delete with no content)
    if (response.status === 204) {
      return true;
    }
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error: any) {
    console.error('Error deleting purchase request:', error);
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('Purchase request not found');
    }
    if (error.response?.status === 403) {
      throw new Error('Access denied: You can only delete your own purchase requests');
    }
    if (error.response?.status === 500) {
      throw new Error('Server error occurred while deleting purchase request');
    }
    
    // Generic error
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete purchase request. Please try again.');
  }
}

export async function approvePurchaseRequest(id: string, supplierData: {
  supplierId: string;
  paymentTerms?: string;
  deliveryAddress?: string;
}): Promise<PurchaseRequest> {
  try {
    const response = await api.put<any>(`/purchaseRequests/${id}/approve`, supplierData);
    
    // Handle different response formats from backend
    let purchaseRequest: PurchaseRequest;
    
    if (response && response.purchaseRequest) {
      // Direct response format
      purchaseRequest = response.purchaseRequest;
    } else if (response && response.data && response.data.purchaseRequest) {
      // Wrapped response format from middleware
      purchaseRequest = response.data.purchaseRequest;
    } else if (response && response._id) {
      // Direct PurchaseRequest object
      purchaseRequest = response;
    } else {
      throw new Error('Failed to approve purchase request - invalid response format');
    }
    
    if (purchaseRequest && purchaseRequest._id) {
      return purchaseRequest;
    } else {
      throw new Error('Failed to approve purchase request - invalid purchase request data');
    }
  } catch (error) {
    console.error('Error approving purchase request:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to approve purchase request. Please try again.');
  }
}

export async function submitPurchaseRequest(id: string): Promise<PurchaseRequest> {
  try {
    const response = await api.put<any>(`/purchaseRequests/${id}/submit`, {});
    
    // Handle different response formats from backend
    // Backend returns: { message: string, purchaseRequest: PurchaseRequest }
    // Middleware wraps it: { success: true, data: { message: string, purchaseRequest: PurchaseRequest } }
    
    let purchaseRequest: PurchaseRequest;
    
    if (response && response.purchaseRequest) {
      // Direct response format
      purchaseRequest = response.purchaseRequest;
    } else if (response && response.data && response.data.purchaseRequest) {
      // Wrapped response format from middleware
      purchaseRequest = response.data.purchaseRequest;
    } else if (response && response._id) {
      // Direct PurchaseRequest object
      purchaseRequest = response;
    } else {
      throw new Error('Failed to submit purchase request - invalid response format');
    }
    
    if (purchaseRequest && purchaseRequest._id) {
      return purchaseRequest;
    } else {
      throw new Error('Failed to submit purchase request - invalid purchase request data');
    }
  } catch (error) {
    console.error('Error submitting purchase request:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to submit purchase request. Please try again.');
  }
}

export async function convertPRtoPO(
  prId: string, 
  supplierId: string, 
  conversionData?: {
    expectedDate?: string;
    paymentTerms?: string;
    deliveryAddress?: string;
    taxRate?: number;
    notes?: string;
  }
): Promise<{ purchaseOrder: any; purchaseRequest: PurchaseRequest }> {
  try {
    console.log('PurchaseRequestService: Converting PR to PO:', { prId, supplierId, conversionData });
    const payload = { 
      supplierId,
      ...conversionData
    };
    const response = await api.post<any>(`/purchaseRequests/${prId}/convert-to-po`, payload);
    
    console.log('PurchaseRequestService: Convert to PO response:', response);
    
    // Handle different response formats
    let purchaseOrder, purchaseRequest;
    
    if (response && response.success && response.purchaseOrder && response.purchaseRequest) {
      // Standard response format
      purchaseOrder = response.purchaseOrder;
      purchaseRequest = response.purchaseRequest;
    } else if (response && response.data && response.data.purchaseOrder && response.data.purchaseRequest) {
      // Wrapped response format from middleware
      purchaseOrder = response.data.purchaseOrder;
      purchaseRequest = response.data.purchaseRequest;
    } else if (response && response.purchaseOrder && response.purchaseRequest) {
      // Direct response format
      purchaseOrder = response.purchaseOrder;
      purchaseRequest = response.purchaseRequest;
    } else {
      console.error('PurchaseRequestService: Invalid convert to PO response format:', response);
      throw new Error('Failed to convert PR to PO - invalid response format');
    }
    
    if (purchaseOrder && purchaseRequest) {
      console.log('PurchaseRequestService: PR to PO conversion successful:', {
        poId: purchaseOrder._id,
        poNumber: purchaseOrder.poNumber,
        prId: purchaseRequest._id,
        prNumber: purchaseRequest.prNumber
      });
      return {
        purchaseOrder,
        purchaseRequest
      };
    } else {
      throw new Error('Failed to convert PR to PO - missing data in response');
    }
  } catch (error) {
    console.error('Error converting PR to PO:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to convert PR to PO. Please try again.');
  }
} 