import { API_BASE_URL } from '@/lib/config';
import { AUTH_CONSTANTS, getAuthToken, setAuthToken, removeAuthToken } from '@/utils/auth';
import { saveAuthData, clearAuthData, checkStorageAvailability } from '@/utils/sessionManager';
import { api } from './apiClient';

// Types
import { User as AuthUser } from '@/contexts/AuthContext';

export type User = AuthUser;

interface AuthResponse {
  token: string;
  user: User;
}

// Token management
export const getStoredToken = (): string | null => {
  const token = getAuthToken();
  return token;
};

export const setStoredToken = (token: string): void => {
  setAuthToken(token);
};

export const removeStoredToken = (): void => {
  // Use the improved clearAuthData function from sessionManager
  clearAuthData();
  
  // Also use the original method as backup
  removeAuthToken();
  localStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
  
  // Double-check to ensure they're removed from localStorage
  if (localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY) || 
      localStorage.getItem(AUTH_CONSTANTS.USER_KEY)) {
    // Try multiple times with increasing delay
    setTimeout(() => {
      localStorage.removeItem(AUTH_CONSTANTS.TOKEN_KEY);
      localStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
      
      // Final check
      setTimeout(() => {
        if (localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY) || 
            localStorage.getItem(AUTH_CONSTANTS.USER_KEY)) {
          console.error('CRITICAL: Failed to clear auth data after multiple attempts!');
        } else {
          console.log('Auth data cleared successfully');
        }
      }, 200);
    }, 100);
  } else {
    console.log('Auth data already cleared');
  }
};

// User management
export const getStoredUser = (): User | null => {
  try {
    const userStr = localStorage.getItem(AUTH_CONSTANTS.USER_KEY);
    if (!userStr) return null;
    
    const user = JSON.parse(userStr);
    return user;
  } catch (error) {
    console.error('Error parsing stored user:', error);
    return null;
  }
};

export const setStoredUser = (user: User): void => {
  if (!user) return;
  localStorage.setItem(AUTH_CONSTANTS.USER_KEY, JSON.stringify(user));
};

// API calls
export const login = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    // First, ensure storage is working
    const isStorageWorking = checkStorageAvailability();
    if (!isStorageWorking) {
      console.error('Storage not working correctly! Login may fail to persist.');
    }
    
    // Clear any existing auth data before login attempt
    clearAuthData();
    
    // Use apiClient for consistent error handling
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    
    // Backend returns { token: string, user: User }
    if (response && response.token && response.user) {
      // Save auth data
      saveAuthData(response.token, response.user);
      return response;
    } else {
      throw new Error('Invalid login response format');
    }
  } catch (error) {
    console.error('Login error:', error);
    // Clear any partial auth data
    clearAuthData();
    throw error;
  }
};

export const logout = (): void => {
  // Clear all auth data
  removeStoredToken();
  
  // Clear session storage
  sessionStorage.clear();
  
  // Clear any other auth-related data
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
  localStorage.removeItem('mbg_token');
  localStorage.removeItem('mbg_user');
  
  console.log('Logout completed - all auth data cleared');
};

export const isTokenValid = (token: string): boolean => {
  if (!token) return false;
  
  try {
    // Basic JWT validation (check if it's a valid JWT format)
    const parts = token.split('.');
    if (parts.length !== 3) return false;
    
    // Check if payload can be decoded
    const payload = JSON.parse(atob(parts[1]));
    const now = Math.floor(Date.now() / 1000);
    
    // Check if token is expired
    if (payload.exp && payload.exp < now) {
      console.log('Token is expired');
      return false;
    }
    
    return true;
  } catch (error) {
    console.error('Error validating token:', error);
    return false;
  }
};

export const checkAuth = async (): Promise<User | null> => {
  try {
    const token = getStoredToken();
    if (!token || !isTokenValid(token)) {
      console.log('No valid token found');
      return null;
    }
    
    // Use apiClient for consistent error handling
    const user = await api.get<User>('/auth/me');
    
    if (user && user.id) {
      // Update stored user data
      setStoredUser(user);
      return user;
    } else {
      console.log('Invalid user data received');
      return null;
    }
  } catch (error) {
    console.error('Auth check error:', error);
    // Clear invalid auth data
    removeStoredToken();
    return null;
  }
};

export const refreshToken = async (): Promise<string | null> => {
  try {
    const token = getStoredToken();
    if (!token) return null;
    
    // Use apiClient for consistent error handling
    const response = await api.post<{ token: string }>('/auth/refresh', { token });
    
    if (response && response.token) {
      setStoredToken(response.token);
      return response.token;
    }
    
    return null;
  } catch (error) {
    console.error('Token refresh error:', error);
    return null;
  }
};

export const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
  try {
    const response = await api.post<{ success: boolean; message: string }>('/auth/change-password', {
      currentPassword,
      newPassword
    });
    
    return response && response.success;
  } catch (error) {
    console.error('Change password error:', error);
    throw error;
  }
};

export const forgotPassword = async (email: string): Promise<boolean> => {
  try {
    const response = await api.post<{ success: boolean; message: string }>('/auth/forgot-password', {
      email
    });
    
    return response && response.success;
  } catch (error) {
    console.error('Forgot password error:', error);
    throw error;
  }
};

export const resetPassword = async (token: string, newPassword: string): Promise<boolean> => {
  try {
    const response = await api.post<{ success: boolean; message: string }>('/auth/reset-password', {
      token,
      newPassword
    });
    
    return response && response.success;
  } catch (error) {
    console.error('Reset password error:', error);
    throw error;
  }
}; 