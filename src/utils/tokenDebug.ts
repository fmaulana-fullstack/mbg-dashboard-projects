import { AUTH_CONSTANTS, getAuthToken } from '@/utils/auth';

/**
 * Utility function to verify the token in localStorage
 * Call this from browser console to debug
 */
export function verifyAuthToken() {
  // Direct localStorage check
  const directToken = localStorage.getItem(AUTH_CONSTANTS.TOKEN_KEY);
  if (directToken) {
    console.log('Token found in localStorage');
  }
  
  // Using utility function
  const utilToken = getAuthToken();
  // Check if token is valid JWT format
  if (directToken) {
    try {
      const parts = directToken.split('.');
      if (parts.length !== 3) {
        console.error('Token is not in valid JWT format (should have 3 parts)');
      } else {
        // Decode and check payload
        try {
          const payload = JSON.parse(atob(parts[1]));
          // Check expiration
          if (payload.exp) {
            const expiryDate = new Date(payload.exp * 1000);
            const now = new Date();
            if (expiryDate <= now) {
              console.log('Token has expired');
            } else {
              console.log('Token is still valid');
            }
          }
        } catch (error) {
          console.error('Failed to decode token payload:', error);
        }
      }
    } catch (error) {
      console.error('Error analyzing token:', error);
    }
  }
  
  return {
    hasToken: !!directToken,
    tokenMatch: directToken === utilToken
  };
}

// Make it available globally in development
if (import.meta.env.DEV) {
  // @ts-ignore
  window.verifyAuthToken = verifyAuthToken;
}
