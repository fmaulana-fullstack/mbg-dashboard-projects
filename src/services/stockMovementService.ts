import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

export async function getStockMovements() {
  const res = await fetch(`${API_BASE_URL}/stockMovements`, {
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

export async function getStockMovementById(id: string) {
  const res = await fetch(`${API_BASE_URL}/stockMovements/${id}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

export async function createStockMovement(data: any) {
  const res = await fetch(`${API_BASE_URL}/stockMovements`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function updateStockMovement(id: string, data: any) {
  const res = await fetch(`${API_BASE_URL}/stockMovements/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function deleteStockMovement(id: string) {
  await fetch(`${API_BASE_URL}/stockMovements/${id}`, { 
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
} 