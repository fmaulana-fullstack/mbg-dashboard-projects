import { store } from '@/store';
import { getAuthToken as getTokenFromRedux } from '@/services/reduxAuthService';

/**
 * Constants for token storage
 * These are kept for backward compatibility, but we're now using Redux for storage
 */
export const AUTH_CONSTANTS = {
  TOKEN_KEY: 'mbg_token',
  USER_KEY: 'mbg_user',
};

/**
 * Get auth token from Redux store (preferred) with fallback to localStorage
 */
export const getAuthToken = (): string | null => {
  // First try to get token from Redux
  const reduxToken = getTokenFromRedux();
  
  if (reduxToken) {
    // Token retrieved from Redux store
    return reduxToken;
  }
  
  // Fallback to localStorage (for backward compatibility only)
  // Redux token not found, checking localStorage
  const token = localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
  // localStorage result checked
  
  return token;
};

/**
 * This function is deprecated. 
 * Token storage should now be handled through Redux actions
 */
export const setAuthToken = (token: string): void => {
  // Direct token setting through utils/auth is deprecated. Use Redux actions instead
  // Setting in localStorage for backward compatibility
  localStorage.setItem(AUTH_CONSTANTS.TOKEN_KEY, token);
};

/**
 * This function is deprecated.
 * Token removal should now be handled through Redux actions
 */
export const removeAuthToken = (): void => {
  // Direct token removal through utils/auth is deprecated. Use Redux actions instead
  // Removing from localStorage for backward compatibility
  localStorage.removeItem(AUTH_CONSTANTS.TOKEN_KEY);
  localStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
};

/**
 * Get auth headers using Redux state with fallback to localStorage
 */
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  // Generating headers
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
