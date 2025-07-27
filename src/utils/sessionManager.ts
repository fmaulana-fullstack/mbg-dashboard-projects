/**
 * Session management utilities to improve authentication reliability
 */
import { AUTH_CONSTANTS } from './auth';

// Storage mechanism options
type StorageMechanism = 'localStorage' | 'sessionStorage';

// Default to localStorage
let storageMechanism: StorageMechanism = 'localStorage';

/**
 * Set the preferred storage mechanism
 */
export function setStorageMechanism(mechanism: StorageMechanism) {
  storageMechanism = mechanism;
  }

/**
 * Get the storage object based on current mechanism setting
 */
function getStorage(): Storage {
  return storageMechanism === 'localStorage' ? localStorage : sessionStorage;
}

/**
 * Check if session storage is working properly
 */
export function checkStorageAvailability(): boolean {
  const storage = getStorage();
  
  try {
    // Test write/read/delete cycle
    const testKey = '__storage_test__';
    storage.setItem(testKey, 'test');
    const testValue = storage.getItem(testKey);
    storage.removeItem(testKey);
    
    // Check if the test was successful
    const isAvailable = testValue === 'test';
    if (!isAvailable) {
      console.error('Storage test failed - value mismatch');
    }
    return isAvailable;
  } catch (e) {
    console.error('Storage unavailable:', e);
    return false;
  }
}

/**
 * Save auth data to storage - this is the primary function to call
 * for setting auth data that ensures both token and user are set
 */
export function saveAuthData(token: string, user: any): boolean {
  try {
    const storage = getStorage();
    
    // Always set token first
    storage.setItem(AUTH_CONSTANTS.TOKEN_KEY, token);
    
    // Then set user data
    storage.setItem(AUTH_CONSTANTS.USER_KEY, JSON.stringify(user));
    
    // Verify both were set
    const tokenCheck = storage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
    const userCheck = storage.getItem(AUTH_CONSTANTS.USER_KEY);
    
    // Log results
    // Return success status
    return !!tokenCheck && !!userCheck;
  } catch (error) {
    console.error('Failed to save auth data:', error);
    return false;
  }
}

/**
 * Clear auth data completely from storage
 */
export function clearAuthData(): void {
  // Try both storage mechanisms to be extra thorough
  try {
    // Clear from localStorage
    localStorage.removeItem(AUTH_CONSTANTS.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
    
    // Also clear from sessionStorage for completeness
    sessionStorage.removeItem(AUTH_CONSTANTS.TOKEN_KEY);
    sessionStorage.removeItem(AUTH_CONSTANTS.USER_KEY);
    
    } catch (error) {
    console.error('Error clearing auth data:', error);
  }
}

/**
 * Helper for debugging auth state across the app
 */
export function getAuthDebugState() {
  // Check both storage mechanisms
  const localToken = localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
  const localUser = localStorage.getItem(AUTH_CONSTANTS.USER_KEY);
  
  const sessionToken = sessionStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
  const sessionUser = sessionStorage.getItem(AUTH_CONSTANTS.USER_KEY);
  
  return {
    localStorage: {
      hasToken: !!localToken,
      tokenPrefix: localToken ? localToken.substring(0, 10) + '...' : null,
      hasUser: !!localUser,
      userName: localUser ? JSON.parse(localUser).name : null
    },
    sessionStorage: {
      hasToken: !!sessionToken,
      tokenPrefix: sessionToken ? sessionToken.substring(0, 10) + '...' : null,
      hasUser: !!sessionUser,
      userName: sessionUser ? JSON.parse(sessionUser).name : null
    },
    currentMechanism: storageMechanism
  };
}

// On module load, check if storage is working
(() => {
  const isStorageWorking = checkStorageAvailability();
  if (!isStorageWorking) {
    console.error('WARNING: Storage is not available or working correctly!');
  } else {
    }
})();

// Make debug function available globally in development
if (import.meta.env.DEV) {
  // @ts-ignore
  window.checkAuthStorage = getAuthDebugState;
}
