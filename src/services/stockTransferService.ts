import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

// Stock Transfer Service - handles STO and SR operations

// Get all stock transfers with pagination and filtering
export async function getStockTransfers(params?: {
  status?: string;
  transferType?: string;
  sourceWarehouseId?: string;
  destinationWarehouseId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}) {
  // Convert params to query string
  const queryParams = params 
    ? '?' + new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]).toString() 
    : '';
    
  const res = await fetch(`${API_BASE_URL}/stockTransfers${queryParams}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

// Get stock transfer by ID
export async function getStockTransferById(id: string) {
  const res = await fetch(`${API_BASE_URL}/stockTransfers/${id}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
};

// Create new stock transfer (STO or SR)
export async function createStockTransfer(transferData: {
  transferType: 'transfer' | 'return';
  sourceWarehouseId: string;
  sourceWarehouseName: string;
  destinationWarehouseId: string;
  destinationWarehouseName: string;
  transferItems: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unit: string;
    batchNumber?: string;
    expiryDate?: Date;
    notes?: string;
  }>;
  transferDate?: Date;
  scheduledDate?: Date;
  referenceType?: string;
  referenceId?: string;
  reason?: string;
  notes?: string;
}) {
  const res = await fetch(`${API_BASE_URL}/stockTransfers`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(transferData)
  });
  return res.json();
}

// Update stock transfer
export async function updateStockTransfer(id: string, updateData: any) {
  const res = await fetch(`${API_BASE_URL}/stockTransfers/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updateData)
  });
  return res.json();
}

// Process stock transfer (change status)
export async function processStockTransfer(id: string, status: 'pending' | 'approved' | 'completed' | 'cancelled') {
  const res = await fetch(`${API_BASE_URL}/stockTransfers/${id}/process`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ status })
  });
  return res.json();
}

// Create a Stock Transfer Order (STO)
export async function createSTO(transferData: any) {
  return createStockTransfer({
    ...transferData,
    transferType: 'transfer'
  });
}

// Create a Stock Return (SR)
export async function createSR(transferData: any) {
  return createStockTransfer({
    ...transferData,
    transferType: 'return'
  });
}
