import { Asset, AssetMovement } from '@/lib/db';
import { api } from './apiClient';

export const scanOutAsset = async (data: any): Promise<AssetMovement> => {
  try {
    const response = await api.post<AssetMovement>('/assets/scan-out', data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to scan out asset - invalid response');
    }
  } catch (error) {
    console.error('Error scanning out asset:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal scan out asset. Silakan coba lagi.');
  }
};

export const scanInAsset = async (data: any): Promise<AssetMovement> => {
  try {
    const response = await api.post<AssetMovement>('/assets/scan-in', data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to scan in asset - invalid response');
    }
  } catch (error) {
    console.error('Error scanning in asset:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal scan in asset. Silakan coba lagi.');
  }
};

export const getAssets = async (): Promise<Asset[]> => {
  try {
    const response = await api.get<Asset[]>('/assets');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('AssetService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching assets:', error);
    throw new Error('Gagal mengambil data asset. Silakan coba lagi.');
  }
};

export const getAssetLogs = async (): Promise<AssetMovement[]> => {
  try {
    const response = await api.get<AssetMovement[]>('/assets/logs');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('AssetService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching asset logs:', error);
    throw new Error('Gagal mengambil log asset. Silakan coba lagi.');
  }
};

export const createAsset = async (data: Omit<Asset, '_id'>): Promise<Asset> => {
  try {
    const response = await api.post<Asset>('/assets', data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to create asset - invalid response');
    }
  } catch (error) {
    console.error('Error creating asset:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal membuat asset. Silakan coba lagi.');
  }
};

export const updateAsset = async (id: string, data: Partial<Asset>): Promise<Asset> => {
  try {
    const response = await api.patch<Asset>(`/assets/${id}`, data);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Failed to update asset - invalid response');
    }
  } catch (error) {
    console.error('Error updating asset:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal update asset. Silakan coba lagi.');
  }
};

export const deleteAsset = async (id: string): Promise<boolean> => {
  try {
    const response = await api.delete<any>(`/assets/${id}`);
    
    // apiClient already extracts data.data, so response is the actual data
    // For delete operations, we just need to check if the request was successful
    // If we reach here, it means the request was successful (no error thrown)
    return true;
  } catch (error) {
    console.error('Error deleting asset:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Gagal menghapus asset. Silakan coba lagi.');
  }
};

export const getAssetById = async (id: string): Promise<Asset> => {
  try {
    const response = await api.get<Asset>(`/assets/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Asset not found');
    }
  } catch (error) {
    console.error('Error fetching asset by ID:', error);
    throw new Error('Gagal mengambil detail asset. Silakan coba lagi.');
  }
}; 