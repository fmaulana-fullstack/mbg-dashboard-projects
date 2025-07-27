import { api } from './apiClient';

export interface User {
  _id?: string;
  id?: string;
  username: string;
  email: string;
  name: string;
  role: string;
  entityId?: string;
  entityType?: string;
  entityName?: string;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export async function getUsers(): Promise<User[]> {
  try {
    const response = await api.get<User[]>('/users');
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('UserService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error fetching users:', error);
    throw new Error('Failed to fetch users. Please try again.');
  }
}

export async function getUserById(id: string): Promise<User | null> {
  try {
    const response = await api.get<User>(`/users/${id}`);
    
    if (response && (response._id || response.id)) {
      return response;
    } else {
      throw new Error('User not found');
    }
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    throw new Error('Failed to fetch user details. Please try again.');
  }
}

export async function createUser(data: Omit<User, '_id' | 'id'>): Promise<User> {
  try {
    const response = await api.post<User>('/users', data);
    
    if (response && (response._id || response.id)) {
      return response;
    } else {
      throw new Error('Failed to create user - invalid response');
    }
  } catch (error) {
    console.error('Error creating user:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create user. Please try again.');
  }
}

export async function updateUser(id: string, data: Partial<User>): Promise<User> {
  try {
    const response = await api.put<User>(`/users/${id}`, data);
    
    if (response && (response._id || response.id)) {
      return response;
    } else {
      throw new Error('Failed to update user - invalid response');
    }
  } catch (error) {
    console.error('Error updating user:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update user. Please try again.');
  }
}

export async function deleteUser(id: string): Promise<boolean> {
  try {
    const response = await api.delete<any>(`/users/${id}`);
    
    // apiClient already extracts data.data, so response is the actual data
    // For delete operations, we just need to check if the request was successful
    // If we reach here, it means the request was successful (no error thrown)
    return true;
  } catch (error) {
    console.error('Error deleting user:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete user. Please try again.');
  }
}

export async function searchUsers(query: string): Promise<User[]> {
  try {
    const response = await api.get<User[]>(`/users?search=${encodeURIComponent(query)}`);
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('UserService: Unexpected search response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error searching users:', error);
    throw new Error('Failed to search users. Please try again.');
  }
} 