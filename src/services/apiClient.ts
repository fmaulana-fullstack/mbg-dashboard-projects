import { store } from '@/store';
import { logout } from '@/store/authSlice';
import { API_BASE_URL } from './api';

/**
 * Generic API request function with authentication and error handling
 */
export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Get auth headers from Redux store
  const authHeaders = store.getState().auth.token 
    ? { 'Authorization': `Bearer ${store.getState().auth.token}` }
    : {};

  const headers = {
    'Content-Type': 'application/json',
    ...authHeaders,
    ...options.headers
  };

  try {
    // Enhanced request logging
    console.log(`API Request: ${options.method || 'GET'} ${endpoint}`);
    
    if (authHeaders.Authorization) {
      const token = authHeaders.Authorization.split(' ')[1];
      console.log(`API Request: Using token: ${token ? 'Yes' : 'No'}`);
    }
    
    const response = await fetch(url, {
      ...options,
      headers,
      // Add cache control to prevent caching issues
      cache: 'no-cache'
    });

    if (!response.ok) {
      // Try to get error details from response
      let errorData;
      try {
        errorData = await response.json();
        console.log(`API Error Response: ${JSON.stringify(errorData)}`);
      } catch (parseError) {
        errorData = {};
      }
      
      // Handle authentication errors (401 Unauthorized)
      if (response.status === 401) {
        console.error('Authentication error - details:', errorData);
        
        // Get current path before any changes
        const currentPath = window.location.pathname;
        
        // Check if this is an /auth/me call that failed
        const isAuthMeEndpoint = url.includes('/auth/me');
        
        // Check Redux auth state before clearing
        const reduxState = store.getState().auth;
        // Add protection for multiple 401s happening in short succession to prevent redirect loops
        const now = Date.now();
        const lastLogoutTime = window.sessionStorage.getItem('last_logout_time');
        const lastLogoutTimestamp = lastLogoutTime ? parseInt(lastLogoutTime, 10) : 0;
        const timeSinceLastLogout = now - lastLogoutTimestamp;
        
        // Only do logout/redirect if we haven't done one in the last 3 seconds
        if (timeSinceLastLogout > 3000) {
          // Dispatch logout action to Redux store - this will clear token and user state
          store.dispatch(logout());
          
          // Mark logout time to prevent rapid repeated logouts
          window.sessionStorage.setItem('last_logout_time', now.toString());
          
          // Log the status after logout
          const reduxStateAfter = store.getState().auth;
          // Only redirect if we're not already on the login page
          if (currentPath !== '/login' && !currentPath.includes('/login')) {
            // Use setTimeout to ensure state updates have time to propagate
            setTimeout(() => {
              window.location.href = '/login';
            }, 100);
          } else {
            console.log('Already on login page, not redirecting');
          }
        } else {
          console.log('Recent logout detected, skipping logout action');
        }
      } else if (response.status === 403) {
        console.error('Permission denied:', errorData);
      } else if (response.status === 404) {
        console.error('Resource not found:', errorData);
      } else if (response.status >= 500) {
        console.error('Server error:', errorData);
      }
      
      // Handle different error response formats from backend
      let errorMessage = 'API request failed';
      
      if (errorData) {
        // Backend returns different formats for errors
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.data && errorData.data.message) {
          errorMessage = errorData.data.message;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
      }
      
      // Always throw an error with details
      throw new Error(errorMessage || `API error (${response.status}): ${response.statusText}`);
    }

    // Check if response is empty
    const text = await response.text();
    if (!text) {
      return {} as T;
    }
    
    // Parse JSON response
    const data = JSON.parse(text);
    
    // Handle different response formats from backend
    // Backend uses standardizeListMiddleware which wraps responses
    if (data && typeof data === 'object') {
      // If response has success field, return the data field
      if (data.success !== undefined && data.data !== undefined) {
        return data.data as T;
      }
      // If response has data field directly
      if (data.data !== undefined) {
        return data.data as T;
      }
      // Return the response as is
      return data as T;
    }
    
    return data as T;
  } catch (error) {
    console.error(`API Error for ${endpoint}:`, error);
    throw error;
  }
}

// Convenience methods for common HTTP methods
export const api = {
  get: <T>(endpoint: string, options: RequestInit = {}) => 
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),
    
  post: <T>(endpoint: string, data: any, options: RequestInit = {}) =>
    apiRequest<T>(endpoint, { 
      ...options, 
      method: 'POST',
      body: JSON.stringify(data)
    }),
    
  put: <T>(endpoint: string, data: any, options: RequestInit = {}) =>
    apiRequest<T>(endpoint, { 
      ...options, 
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    
  patch: <T>(endpoint: string, data: any, options: RequestInit = {}) =>
    apiRequest<T>(endpoint, { 
      ...options, 
      method: 'PATCH',
      body: JSON.stringify(data)
    }),
    
  delete: <T>(endpoint: string, options: RequestInit = {}) =>
    apiRequest<T>(endpoint, { ...options, method: 'DELETE' })
};
