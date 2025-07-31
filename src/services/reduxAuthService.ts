import { store } from '@/store';
import { loginSuccess, logout as logoutAction, setError, updateUser } from '@/store/authSlice';
import { API_BASE_URL } from '@/lib/config';

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  entityId: string;
  entityName: string;
  entityType: string;
  parentEntityId?: string;
  isActive?: boolean;
  permissions?: string[];
}

interface AuthResponse {
  token: string;
  user: User;
}

/**
 * Login function using Redux for state management
 * Supports both email and username login
 */
export const login = async (emailOrUsername: string, password: string): Promise<AuthResponse> => {
  let timeoutId: NodeJS.Timeout | undefined;
  
  try {
    // Set loading state
    store.dispatch(setError(null));
    
    // Add timeout to prevent hanging requests
    const controller = new AbortController();
    timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    const loginStart = Date.now();
    
    // Determine if input is email or username
    const isEmail = emailOrUsername.includes('@');
    const requestBody = isEmail 
      ? { email: emailOrUsername, password }
      : { username: emailOrUsername, password };
    
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });
    
    // Clear timeout since we got a response
    clearTimeout(timeoutId);
    
    // Handle error responses
    if (!response.ok) {
      // Try to get error message from response
      let errorData = {};
      
      try {
        const errorText = await response.text();
        try {
          errorData = JSON.parse(errorText);
        } catch (jsonError) {
          // If can't parse as JSON, use text as message
          errorData = { message: errorText || response.statusText || 'Unknown error' };
        }
      } catch (e) {
        console.error('Redux Auth: Error reading response:', e);
        errorData = { 
          message: response.statusText || 'Server error',
          status: response.status
        };
      }
      
      console.error('Redux Auth: Server rejected login:', errorData);
      
      // Dispatch specific error message, don't wrap in "Network error"
      const errorMessage = (errorData as any).message || 'Login failed';
      store.dispatch(setError(errorMessage));
      throw new Error(errorMessage);
    }
    
    // Handle successful response
    let data;
    try {
      data = await response.json();
      
      // Validate that we have the expected data format
      if (!data.token || !data.user || !data.user.id) {
        console.error('Redux Auth: Incomplete login response data:', data);
        store.dispatch(setError('Received incomplete data from server'));
        throw new Error('Invalid login response format');
      }
      
      // Check if response indicates success
      if (data.status === 'error') {
        console.error('Redux Auth: Server returned error status:', data.message);
        store.dispatch(setError(data.message || 'Login failed'));
        throw new Error(data.message || 'Login failed');
      }
      
      // Dispatch success action to Redux - this will store in Redux and localStorage via Redux Persist
      store.dispatch(loginSuccess({ 
        user: data.user,
        token: data.token
      }));
      
      // Verify the state was updated correctly
      const stateAfterLogin = store.getState().auth;
      // Set a session flag to help with navigation after login
      sessionStorage.setItem('just_logged_in', 'true');
      return data;
    } catch (parseError) {
      console.error('Redux Auth: Error parsing successful response:', parseError);
      store.dispatch(setError('Error processing server response'));
      throw new Error('Error processing login response');
    }
  } catch (fetchError: any) {
    // Clear timeout if there was an error
    if (timeoutId) clearTimeout(timeoutId);
    
    // Handle network errors or timeouts
    console.error('Redux Auth: Error during login:', fetchError);
    
    // Check if it was an abort error
    if (fetchError.name === 'AbortError') {
      store.dispatch(setError('Login request timed out. Please check your connection and try again.'));
      throw new Error('Login request timed out');
    }
    
    // Don't wrap error messages that are already meaningful
    if (fetchError.message.includes('Invalid credentials') || 
        fetchError.message.includes('Account is inactive') ||
        fetchError.message.includes('Email and password')) {
      store.dispatch(setError(fetchError.message));
      throw fetchError; // Pass through the original error
    }
    
    // Only use generic network error for actual network issues
    store.dispatch(setError('Network error. Please check your connection and try again.'));
    throw new Error(`Connection error: ${fetchError.message}`);
  } finally {
    // Clear any loading states
    if (timeoutId) clearTimeout(timeoutId);
  }
};

/**
 * Logout function using Redux
 */
export const logout = (): void => {
  store.dispatch(logoutAction());
  sessionStorage.clear();
  localStorage.removeItem('authToken');
  localStorage.removeItem('user');
};

/**
 * Get current user data from server
 */
export const getMe = async (): Promise<User> => {
  const token = store.getState().auth.token;
  
  if (!token) {
    throw new Error('No authentication token available');
  }
  
  // Check for rate limiting - don't make too many requests
  const MIN_REQUEST_INTERVAL = 5000; // 5 seconds
  const lastRequestTime = sessionStorage.getItem('last_auth_me_request');
  
  if (lastRequestTime) {
    const now = Date.now();
    const lastRequest = parseInt(lastRequestTime, 10);
    
    // If we requested less than MIN_REQUEST_INTERVAL ago, use cached data instead
    if (now - lastRequest < MIN_REQUEST_INTERVAL) {
      // Return the current user from the Redux store if available
      const currentUser = store.getState().auth.user;
      if (currentUser) {
        return currentUser;
      }
      
      // If no cached user for some reason, continue with the request but log warning
    }
  }
  
  // Record this request time
  sessionStorage.setItem('last_auth_me_request', Date.now().toString());
  
  // Check for a recent failed auth attempt to prevent rapid retries
  const lastFailedTime = sessionStorage.getItem('last_auth_me_failed');
  if (lastFailedTime) {
    const now = Date.now();
    const lastAttempt = parseInt(lastFailedTime, 10);
    // If last attempt was less than 2 seconds ago, prevent retrying too quickly
    if (now - lastAttempt < 2000) {
      throw new Error('Too many rapid authentication requests');
    }
  }
  
  try {
    // Getting user data
    
    const headers = { 
      'Authorization': `Bearer ${token}`,
      'Cache-Control': 'no-cache',
      'X-Requested-With': 'XMLHttpRequest'
    };
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    const response = await fetch(`${API_BASE_URL}/auth/me`, { 
      headers,
      cache: 'no-cache',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      console.error(`Redux Auth: Error getting user: Status ${response.status}`);
      
      // Record failure time to implement backoff
      sessionStorage.setItem('last_auth_me_failed', Date.now().toString());
      
      // Try to get more detailed error information
      let errorText = "";
      try {
        const errorData = await response.json();
        errorText = errorData.message || response.statusText;
      } catch (e) {
        errorText = response.statusText;
      }
      
      // Handle specific error status
      if (response.status === 401) {
        store.dispatch(logoutAction());
        throw new Error('Authentication expired');
      }
      
      throw new Error(`Error getting user data: ${errorText}`);
    }
    
    const data = await response.json();
    
    if (!data) {
      console.error('Redux Auth: Empty response from auth/me');
      throw new Error('Invalid response from server');
    }
    
    // Clear any failed status since we succeeded
    sessionStorage.removeItem('last_auth_me_failed');
    
    // Make sure we have valid user data
    if (!data.id || !data.role) {
      console.error('Redux Auth: Invalid user data returned:', data);
      throw new Error('Invalid user data format');
    }
    
    // Update the Redux store with fresh user data
    store.dispatch(updateUser(data));
    
    return data;
  } catch (error) {
    console.error('Redux Auth: GetMe error:', error);
    
    if (error.name === 'AbortError') {
      throw new Error('Request timeout while getting user data');
    }
    
    // Increment failed counter
    const failedCount = parseInt(sessionStorage.getItem('auth_me_failed_count') || '0', 10);
    sessionStorage.setItem('auth_me_failed_count', (failedCount + 1).toString());
    
    // If we've failed too many times in a row, log out
    if (failedCount >= 5) {
      console.error('Redux Auth: Too many failed auth/me attempts, logging out');
      store.dispatch(logoutAction());
    }
    
    throw error;
  }
};

/**
 * Get current auth token from Redux store
 */
export const getAuthToken = (): string | null => {
  return store.getState().auth.token;
};

/**
 * Get current user from Redux store
 */
export const getCurrentUser = (): User | null => {
  return store.getState().auth.user;
};

/**
 * Get auth headers for API requests
 */
export const getAuthHeaders = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};
