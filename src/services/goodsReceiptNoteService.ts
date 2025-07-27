import { GoodsReceiptNote } from '@/lib/db';
import { api } from './apiClient';

export async function getGoodsReceiptNotes(): Promise<GoodsReceiptNote[]> {
  try {
    const response = await api.get<any>('/goodsReceiptNotes');
    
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
  } catch (error) {
    console.error('Error fetching goods receipt notes:', error);
    throw new Error('Failed to fetch goods receipt notes. Please try again.');
  }
}

export async function getGoodsReceiptNoteById(id: string): Promise<GoodsReceiptNote> {
  try {
    const response = await api.get<GoodsReceiptNote>(`/goodsReceiptNotes/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Goods receipt note not found');
    }
  } catch (error) {
    console.error('Error fetching goods receipt note by ID:', error);
    throw new Error('Failed to fetch goods receipt note details. Please try again.');
  }
}

export async function createGoodsReceiptNote(data: Omit<GoodsReceiptNote, '_id'>): Promise<GoodsReceiptNote> {
  try {
    const response = await api.post<any>('/goodsReceiptNotes', data);
    
    // Handle different response formats from backend
    let goodsReceiptNote: GoodsReceiptNote;
    
    if (response && response.goodsReceiptNote) {
      // Direct response format
      goodsReceiptNote = response.goodsReceiptNote;
    } else if (response && response.data && response.data.goodsReceiptNote) {
      // Wrapped response format from middleware
      goodsReceiptNote = response.data.goodsReceiptNote;
    } else if (response && response._id) {
      // Direct GoodsReceiptNote object
      goodsReceiptNote = response;
    } else {
      throw new Error('Failed to create goods receipt note - invalid response format');
    }
    
    if (goodsReceiptNote && goodsReceiptNote._id) {
      return goodsReceiptNote;
    } else {
      throw new Error('Failed to create goods receipt note - invalid goods receipt note data');
    }
  } catch (error) {
    console.error('Error creating goods receipt note:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create goods receipt note. Please try again.');
  }
}

export async function updateGoodsReceiptNote(id: string, data: Partial<GoodsReceiptNote>): Promise<GoodsReceiptNote> {
  try {
    const response = await api.put<any>(`/goodsReceiptNotes/${id}`, data);
    
    // Handle different response formats from backend
    let goodsReceiptNote: GoodsReceiptNote;
    
    if (response && response.goodsReceiptNote) {
      // Direct response format
      goodsReceiptNote = response.goodsReceiptNote;
    } else if (response && response.data && response.data.goodsReceiptNote) {
      // Wrapped response format from middleware
      goodsReceiptNote = response.data.goodsReceiptNote;
    } else if (response && response._id) {
      // Direct GoodsReceiptNote object
      goodsReceiptNote = response;
    } else {
      throw new Error('Failed to update goods receipt note - invalid response format');
    }
    
    if (goodsReceiptNote && goodsReceiptNote._id) {
      return goodsReceiptNote;
    } else {
      throw new Error('Failed to update goods receipt note - invalid goods receipt note data');
    }
  } catch (error) {
    console.error('Error updating goods receipt note:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update goods receipt note. Please try again.');
  }
}

export async function deleteGoodsReceiptNote(id: string): Promise<boolean> {
  try {
    // Backend returns 204 (no content) for successful delete
    const response = await api.delete<any>(`/goodsReceiptNotes/${id}`);
    
    // Check if response status is 204 (successful delete with no content)
    if (response.status === 204) {
      return true;
    }
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error: any) {
    console.error('Error deleting goods receipt note:', error);
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      throw new Error('Goods receipt note not found');
    }
    if (error.response?.status === 403) {
      throw new Error('Access denied: You can only delete your own goods receipt notes');
    }
    if (error.response?.status === 500) {
      throw new Error('Server error occurred while deleting goods receipt note');
    }
    
    // Generic error
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete goods receipt note. Please try again.');
  }
} 

export async function generateGRNFromDN(dnId: string): Promise<any> {
  try {
    const response = await api.post<any>(`/goodsReceiptNotes/generate-from-dn/${dnId}`, {});
    return response;
  } catch (error) {
    console.error('Error generating GRN from DN:', error);
    throw new Error('Failed to generate GRN from DN. Please try again.');
  }
}

export async function generateInvoiceFromGRN(grnId: string): Promise<any> {
  try {
    const response = await api.post<any>(`/goodsReceiptNotes/${grnId}/generate-invoice`, {});
    return response;
  } catch (error) {
    console.error('Error generating invoice from GRN:', error);
    throw new Error('Failed to generate invoice from GRN. Please try again.');
  }
}

export async function generateAPFromGRN(grnId: string): Promise<any> {
  try {
    const response = await api.post<any>(`/goodsReceiptNotes/${grnId}/generate-ap`, {});
    return response;
  } catch (error) {
    console.error('Error generating AP from GRN:', error);
    throw new Error('Failed to generate AP from GRN. Please try again.');
  }
}

export async function generateAPFromGRNForSupplier(grnId: string): Promise<any> {
  try {
    const response = await api.post<any>(`/goodsReceiptNotes/${grnId}/generate-ap-for-supplier`, {});
    return response;
  } catch (error) {
    console.error('Error generating AP from GRN for supplier:', error);
    throw new Error('Failed to generate AP from GRN for supplier. Please try again.');
  }
} 