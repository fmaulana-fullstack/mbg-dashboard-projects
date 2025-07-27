/**
 * Token validation utility for debugging and improving token handling
 */
import { AUTH_CONSTANTS, getAuthToken } from './auth';

/**
 * Validates and checks the token before making API requests
 * @returns Object with validation results
 */
export function validateTokenBeforeRequest() {
  const token = getAuthToken();
  
  if (!token) {
    return { valid: false, reason: 'NO_TOKEN' };
  }
  
  try {
    // Check token format
    const parts = token.split('.');
    if (parts.length !== 3) {
      return { valid: false, reason: 'INVALID_FORMAT' };
    }
    
    // Decode payload
    const payload = JSON.parse(atob(parts[1]));
    
    // Check required fields
    if (!payload.id) {
      return { valid: false, reason: 'MISSING_USER_ID' };
    }
    
    // Check expiration
    if (payload.exp) {
      const expiryTime = payload.exp * 1000;
      const now = Date.now();
      
      if (expiryTime <= now) {
        return { valid: false, reason: 'EXPIRED', expiry: new Date(expiryTime) };
      }
      
      // Check if token will expire soon (within 5 minutes)
      const fiveMinutes = 5 * 60 * 1000;
      if (expiryTime - now < fiveMinutes) {
        return { valid: true, warning: 'EXPIRES_SOON', expiry: new Date(expiryTime) };
      }
    } else {
      // No expiration set
    }
    
    // All checks passed
    return { 
      valid: true, 
      payload,
      expiry: payload.exp ? new Date(payload.exp * 1000) : undefined
    };
    
  } catch (error) {
    console.error('validateToken: Error parsing token', error);
    return { valid: false, reason: 'PARSE_ERROR', error };
  }
}

// Make it globally available in development mode
if (import.meta.env.DEV) {
  // @ts-ignore
  window.validateToken = validateTokenBeforeRequest;
}

// Monkey patch fetch to validate token before each request
const originalFetch = window.fetch;
window.fetch = function(input, init) {
  // Only validate for API requests
  let url: string;
  if (typeof input === 'string') {
    url = input;
  } else if (input instanceof Request) {
    url = input.url;
  } else if (input instanceof URL) {
    url = input.toString();
  } else {
    url = String(input);
  }
  
  // Skip validation for auth endpoints to prevent circular dependencies
  const isAuthEndpoint = url.includes('/api/auth/');
  
  if (url.includes('/api/') && !isAuthEndpoint) {
    const validation = validateTokenBeforeRequest();
    // If token is invalid and this is an API request, we might need to handle it
    if (!validation.valid) {
      // Don't take action here, let the API request go through and handle 401 properly
      // This prevents premature logout and redirect issues
    }
  }
  
  return originalFetch.apply(this, [input, init]);
};
