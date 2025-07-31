import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

export interface ARAPItem {
  _id: string;
  type: "AR" | "AP";
  referenceType: "SalesOrder" | "PurchaseOrder";
  referenceId: string;
  entityId: string;
  amount: number;
  status: "unpaid" | "partial" | "paid";
  dueDate: string;
  paidAmount: number;
  createdAt: string;
}

export async function getARData(): Promise<ARAPItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap?type=AR`, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const response = await res.json();
    
    // Handle both response formats:
    // 1. Direct array response (legacy)
    // 2. Wrapped response: { success: true, data: [...], count: ..., message: ... }
    let data;
    if (Array.isArray(response)) {
      data = response;
    } else if (response && typeof response === 'object' && response.success && Array.isArray(response.data)) {
      data = response.data;
    } else {
      data = [];
    }
    
    // Filter agar hanya type AR
    return Array.isArray(data) ? data.filter((item) => item.type === 'AR') : [];
  } catch (error) {
    console.error('Error fetching AR data:', error);
    return [];
  }
}

export async function getAPData(): Promise<ARAPItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap?type=AP`, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const response = await res.json();
    
    // Handle both response formats:
    // 1. Direct array response (legacy)
    // 2. Wrapped response: { success: true, data: [...], count: ..., message: ... }
    let data;
    if (Array.isArray(response)) {
      data = response;
    } else if (response && typeof response === 'object' && response.success && Array.isArray(response.data)) {
      data = response.data;
    } else {
      data = [];
    }
    
    // Filter agar hanya type AP
    return Array.isArray(data) ? data.filter((item) => item.type === 'AP') : [];
  } catch (error) {
    console.error('Error fetching AP data:', error);
    return [];
  }
}

export async function getAllARAPData(): Promise<ARAPItem[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap`, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const response = await res.json();
    
    // Handle both response formats:
    // 1. Direct array response (legacy)
    // 2. Wrapped response: { success: true, data: [...], count: ..., message: ... }
    let data;
    if (Array.isArray(response)) {
      data = response;
    } else if (response && typeof response === 'object' && response.success && Array.isArray(response.data)) {
      data = response.data;
    } else {
      data = [];
    }
    
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error fetching ARAP data:', error);
    return [];
  }
}

export async function getARAPById(id: string): Promise<ARAPItem | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap/${id}`, {
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    return await res.json();
  } catch (error) {
    console.error('Error fetching ARAP by ID:', error);
    return null;
  }
}

export async function updateARAPStatus(id: string, status: "unpaid" | "partial" | "paid", paidAmount?: number): Promise<ARAPItem | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap/${id}`, {
      method: 'PUT',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        status,
        ...(paidAmount !== undefined && { paidAmount }),
      }),
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    return await res.json();
  } catch (error) {
    console.error('Error updating ARAP status:', error);
    return null;
  }
}

export async function deleteARAP(id: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/arap/${id}`, {
      method: 'DELETE',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting ARAP:', error);
    return false;
  }
}