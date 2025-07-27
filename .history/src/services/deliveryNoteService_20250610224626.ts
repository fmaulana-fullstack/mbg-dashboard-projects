import { API_BASE_URL } from './api';

export async function getDeliveryNotes() {
  const res = await fetch(`${API_BASE_URL}/deliveryNotes`);
  return res.json();
}

export async function getDeliveryNoteById(id: string) {
  const res = await fetch(`${API_BASE_URL}/deliveryNotes/${id}`);
  return res.json();
}

export async function createDeliveryNote(data: any) {
  const res = await fetch(`${API_BASE_URL}/deliveryNotes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function updateDeliveryNote(id: string, data: any) {
  const res = await fetch(`${API_BASE_URL}/deliveryNotes/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

export async function deleteDeliveryNote(id: string) {
  await fetch(`${API_BASE_URL}/deliveryNotes/${id}`, { method: 'DELETE' });
} 