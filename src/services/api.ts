// API Configuration
// const DEFAULT_API_URL = "http://localhost:5000/api";
// export const API_BASE_URL =  DEFAULT_API_URL;
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Debug settings
export const DEBUG = import.meta.env.VITE_DEBUG === 'true';

// API configuration loaded

/**
 * Helper function to check if the API is reachable
 * Useful for debugging connection issues
 */
export async function checkApiConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    // Checking API connection
    const response = await fetch(`${API_BASE_URL}/health`, { 
      signal: controller.signal,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      return { 
        success: true, 
        message: `API is reachable at ${API_BASE_URL}` 
      };
    } else {
      return { 
        success: false, 
        message: `API returned status ${response.status}: ${response.statusText}` 
      };
    }
  } catch (error: any) {
    // API connection check failed
    return { 
      success: false, 
      message: error.name === 'AbortError' 
        ? 'API connection timed out'
        : `API connection error: ${error.message}`
    };
  }
}