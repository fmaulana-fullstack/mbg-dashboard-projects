import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

export async function getInventoryItems() {
  const res = await fetch(`${API_BASE_URL}/inventory`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  const response = await res.json();
  return response.data || response || [];
}

export async function getInventoryItemById(id: string) {
  const res = await fetch(`${API_BASE_URL}/inventory/${id}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  const response = await res.json();
  return response.data || response;
}

export async function createInventoryItem(data: any) {
  const res = await fetch(`${API_BASE_URL}/inventory`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  const response = await res.json();
  return response.data || response;
}

export async function updateInventoryItem(id: string, data: any) {
  const res = await fetch(`${API_BASE_URL}/inventory/${id}`, {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data)
  });
  const response = await res.json();
  return response.data || response;
}

export async function deleteInventoryItem(id: string) {
  await fetch(`${API_BASE_URL}/inventory/${id}`, { 
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
} 