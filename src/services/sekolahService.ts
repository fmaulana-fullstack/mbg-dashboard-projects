import { api } from './apiClient';
import { Sekolah } from '@/lib/entities';

export const getSekolahs = async (): Promise<Sekolah[]> => {
  try {
    const response = await api.get<Sekolah[]>('/sekolahs');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('SekolahService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching sekolahs:', error);
    throw new Error('Failed to fetch sekolahs. Please try again.');
  }
};

export const getSekolahById = async (id: string): Promise<Sekolah | null> => {
  try {
    const response = await api.get<Sekolah>(`/sekolahs/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      return null;
    }
  } catch (error) {
    console.error('Error fetching sekolah by ID:', error);
    throw new Error('Failed to fetch sekolah details. Please try again.');
  }
};

export const createSekolah = async (sekolahData: Omit<Sekolah, '_id'>): Promise<Sekolah> => {
  try {
    const response = await api.post<Sekolah>('/sekolahs', sekolahData);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create sekolah - invalid response');
    }
  } catch (error) {
    console.error('Error creating sekolah:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create sekolah. Please try again.');
  }
};

export const updateSekolah = async (id: string, sekolahData: Partial<Sekolah>): Promise<Sekolah> => {
  try {
    const response = await api.put<Sekolah>(`/sekolahs/${id}`, sekolahData);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update sekolah - invalid response');
    }
  } catch (error) {
    console.error('Error updating sekolah:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update sekolah. Please try again.');
  }
};

export const deleteSekolah = async (id: string): Promise<boolean> => {
  try {
    // Backend returns 204 (no content) for successful delete
    await api.delete<any>(`/sekolahs/${id}`);
    
    // If we reach here, delete was successful (no exception thrown)
    return true;
  } catch (error) {
    console.error('Error deleting sekolah:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete sekolah. Please try again.');
  }
}; 