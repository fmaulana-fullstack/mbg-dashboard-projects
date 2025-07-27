import { api } from './apiClient';
import { Koperasi } from '@/lib/entities';

export const getKoperasis = async (): Promise<Koperasi[]> => {
  try {
    const response = await api.get<Koperasi[]>('/koperasis');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('KoperasiService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching koperasis:', error);
    throw new Error('Failed to fetch koperasis. Please try again.');
  }
};

export const getKoperasiById = async (id: string): Promise<Koperasi | null> => {
  try {
    const response = await api.get<Koperasi>(`/koperasis/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching koperasi by ID:', error);
    throw new Error('Failed to fetch koperasi details. Please try again.');
  }
};

function normalizeKoperasiPayload(data: any) {
  return {
    ...data,
    bankAccount: data.bankAccount ?? '',
    accountName: data.accountName ?? '',
    bankName: data.bankName ?? '',
  };
}

export const createKoperasi = async (koperasiData: Omit<Koperasi, '_id'>): Promise<Koperasi> => {
  try {
    const payload = normalizeKoperasiPayload(koperasiData);
    const response = await api.post<Koperasi>('/koperasis', payload);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create koperasi - invalid response');
    }
  } catch (error) {
    console.error('Error creating koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create koperasi. Please try again.');
  }
};

export const updateKoperasi = async (id: string, koperasiData: Partial<Koperasi>): Promise<Koperasi> => {
  try {
    const payload = normalizeKoperasiPayload(koperasiData);
    const response = await api.put<Koperasi>(`/koperasis/${id}`, payload);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update koperasi - invalid response');
    }
  } catch (error) {
    console.error('Error updating koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update koperasi. Please try again.');
  }
};

export const deleteKoperasi = async (id: string): Promise<boolean> => {
  try {
    // Backend returns 204 (no content) for successful delete
    await api.delete<any>(`/koperasis/${id}`);
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error) {
    console.error('Error deleting koperasi:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete koperasi. Please try again.');
  }
}; 