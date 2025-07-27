import { Warehouse } from '@/lib/db';
import { api } from './apiClient';

export async function getWarehouses(): Promise<Warehouse[]> {
  try {
    const response = await api.get<Warehouse[]>('/warehouses');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('WarehouseService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching warehouses:', error);
    throw new Error('Failed to fetch warehouses. Please try again.');
  }
}

export async function getWarehouseById(id: string): Promise<Warehouse> {
  try {
    const response = await api.get<Warehouse>(`/warehouses/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Warehouse not found');
    }
  } catch (error) {
    console.error('Error fetching warehouse by ID:', error);
    throw new Error('Failed to fetch warehouse details. Please try again.');
  }
}

export async function createWarehouse(data: Omit<Warehouse, '_id'>): Promise<Warehouse> {
  try {
    const response = await api.post<Warehouse>('/warehouses', data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create warehouse - invalid response');
    }
  } catch (error) {
    console.error('Error creating warehouse:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create warehouse. Please try again.');
  }
}

export async function updateWarehouse(id: string, data: Partial<Warehouse>): Promise<Warehouse> {
  try {
    const response = await api.put<Warehouse>(`/warehouses/${id}`, data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update warehouse - invalid response');
    }
  } catch (error) {
    console.error('Error updating warehouse:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update warehouse. Please try again.');
  }
}

export async function deleteWarehouse(id: string): Promise<boolean> {
  try {
    const response = await api.delete<any>(`/warehouses/${id}`);
    
    // apiClient already extracts data.data, so response is the actual data
    // For delete operations, we just need to check if the request was successful
    // If we reach here, it means the request was successful (no error thrown)
    return true;
  } catch (error) {
    console.error('Error deleting warehouse:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete warehouse. Please try again.');
  }
}

export async function getWarehouseCode(): Promise<string> {
  try {
    const response = await api.get<{ code: string }>('/warehouses/generate-code');
    
    if (response && response.code) {
      return response.code;
    } else {
      throw new Error('Failed to generate warehouse code');
    }
  } catch (error) {
    console.error('Error generating warehouse code:', error);
    throw new Error('Failed to generate warehouse code. Please try again.');
  }
} 