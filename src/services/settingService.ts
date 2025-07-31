import { API_BASE_URL } from '@/lib/config';
import { getAuthHeaders } from './reduxAuthService';

export async function getAllSettings() {
  const res = await fetch(`${API_BASE_URL}/settings`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

export async function getSettingByKey(key: string) {
  const res = await fetch(`${API_BASE_URL}/settings/${key}`, {
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
  });
  return res.json();
}

export async function setSettingByKey(key: string, value: any, updatedBy?: string) {
  const res = await fetch(`${API_BASE_URL}/settings/${key}`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ value, updatedBy }),
  });
  return res.json();
} 