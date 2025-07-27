import { api } from './apiClient';
import { Dapur } from '@/lib/entities';

export const getDapurs = async (): Promise<Dapur[]> => {
  try {
    const response = await api.get<Dapur[]>('/dapurs');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('DapurService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching dapurs:', error);
    throw new Error('Failed to fetch dapurs. Please try again.');
  }
};

export const getDapurById = async (id: string): Promise<Dapur | null> => {
  try {
    const response = await api.get<Dapur>(`/dapurs/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching dapur by ID:', error);
    throw new Error('Failed to fetch dapur details. Please try again.');
  }
};

export const createDapur = async (dapurData: Omit<Dapur, '_id'>): Promise<Dapur> => {
  try {
    const response = await api.post<Dapur>('/dapurs', dapurData);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create dapur - invalid response');
    }
  } catch (error) {
    console.error('Error creating dapur:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create dapur. Please try again.');
  }
};

export const updateDapur = async (id: string, dapurData: Partial<Dapur>): Promise<Dapur> => {
  try {
    const response = await api.put<Dapur>(`/dapurs/${id}`, dapurData);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update dapur - invalid response');
    }
  } catch (error) {
    console.error('Error updating dapur:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update dapur. Please try again.');
  }
};

export const deleteDapur = async (id: string): Promise<boolean> => {
  try {
    // Backend returns 204 (no content) for successful delete
    await api.delete<any>(`/dapurs/${id}`);
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error) {
    console.error('Error deleting dapur:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete dapur. Please try again.');
  }
};

export const getDapurWithParent = async (id: string): Promise<{ dapur: Dapur; koperasi: any } | null> => {
  try {
    const response = await api.get<{ dapur: Dapur; koperasi: any }>(`/dapurs/${id}/with-parent`);
    
    if (response && response.dapur && response.dapur._id) {
      return response;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching dapur with parent:', error);
    throw new Error('Failed to fetch dapur with parent. Please try again.');
  }
}; 