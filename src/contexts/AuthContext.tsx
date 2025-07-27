import React, { createContext, useContext, useState, useEffect } from "react";
import { hasModuleAccess } from "@/lib/modules";
import * as reduxAuthService from "@/services/reduxAuthService";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import { getDefaultRouteForRole } from '@/utils/routeUtils';

export type UserRole =
  | "superadmin"
  | "koperasi"
  | "dapur"
  | "ahligizi" 
  | "akunting"
  | "operasional"
  | "supplier"
  | "sekolah";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  entityId: string;
  entityName: string;
  entityType: string;
  parentEntityId?: string;
  isActive?: boolean;
  permissions?: string[];
}

interface AuthContextType {
  user: User | null;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  hasAccess: (moduleId: string) => boolean;
  hasPermission: (permissionId: string) => boolean;
  refreshUser: () => Promise<void>;
  checkAuthState: () => { isAuthenticated: boolean; tokenExists: boolean; userExists: boolean; isLoading: boolean };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Get auth state from Redux store
  const { user, token, isLoading: reduxLoading } = useAppSelector(state => state.auth);
  const [localLoading, setLocalLoading] = useState(true);
  const [rehydrated, setRehydrated] = useState(false);
  const navigate = useNavigate();

  // Flag to prevent multiple token validations
  const [hasAttemptedValidation, setHasAttemptedValidation] = useState(false);

  // Tunggu persist rehydrated
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).__PERSIST_REHYDRATED) setRehydrated(true);
    else {
      const interval = setInterval(() => {
        if (typeof window !== 'undefined' && (window as any).__PERSIST_REHYDRATED) {
          setRehydrated(true);
          clearInterval(interval);
        }
      }, 50);
      return () => clearInterval(interval);
    }
  }, []);

  useEffect(() => {
    if (!rehydrated) return; // Jangan validasi sebelum persist selesai

    // Skip validation if we've already tried and no token has changed
    if (hasAttemptedValidation && !token) {
      return;
    }
    
    const initAuth = async () => {
      try {
        setLocalLoading(true);
        
        if (!token) {
          setLocalLoading(false);
          setHasAttemptedValidation(true);
          return;
        }
        
        try {
          // Verify token with backend
          const userData = await reduxAuthService.getMe();
          setHasAttemptedValidation(true);
        } catch (error) {
          console.error('Token validation failed:', error);
          // When validation fails, we should clear any stale token
          // Mark validation as attempted to prevent loops
          setHasAttemptedValidation(true);
        }
      } finally {
        setLocalLoading(false);
      }
    };

    initAuth();
  }, [token, reduxLoading, hasAttemptedValidation, rehydrated]);

  // Token refresh interval with rate limiting
  useEffect(() => {
    if (!token || !user) return;

    // Track last successful refresh to prevent excessive requests
    let lastSuccessfulRefresh = Date.now();
    const MIN_REFRESH_INTERVAL = 60000; // 1 minute minimum between refreshes
    
    // Set up a refresh function that we'll use both on interval and before critical operations
    const refreshUserData = async () => {
      try {
        // Check if we still have a token before attempting refresh
        const currentToken = reduxAuthService.getAuthToken();
        if (!currentToken) {
          return false;
        }
        
        // Check if enough time has passed since last refresh
        const now = Date.now();
        if (now - lastSuccessfulRefresh < MIN_REFRESH_INTERVAL) {
          return true; // Return success without actual refresh
        }
        
        const userData = await reduxAuthService.getMe();
        // Update last refresh timestamp
        lastSuccessfulRefresh = Date.now();
        
        return true;
      } catch (error) {
        console.error('Token refresh error:', error);
        
        // Handle specific error cases
        if (error.message?.includes('401') || error.message?.includes('Role not found')) {
          return false;
        }
        
        // For other errors, we can try again later
        return false;
      }
    };
    
    // Make the refresh function available globally for on-demand use
    // This helps components refresh auth state before critical operations
    window._refreshAuthState = refreshUserData;
    
    // Only set up refresh interval if we have a valid authenticated session
    // Use a much longer interval (15 minutes) to reduce unnecessary API calls
    const refreshInterval = setInterval(async () => {
      const success = await refreshUserData();
      if (!success) {
        clearInterval(refreshInterval);
      }
    }, 15 * 60 * 1000);  // Refresh every 15 minutes instead of 5

    // Skip immediate refresh on mount as the auth state was already loaded
    // This prevents the double /api/auth/me call that happens on login
    
    return () => {
      clearInterval(refreshInterval);
      // @ts-ignore
      delete window._refreshAuthState;
    };
  }, [token, user]);

  // Access control helpers
  const hasAccess = (moduleId: string): boolean => {
    if (!user) return false;
    return hasModuleAccess(moduleId, user.role as UserRole);
  };

  const hasPermission = (permissionId: string): boolean => {
    if (!user || !user.permissions) return false;
    
    if (user.role === "superadmin") return true;
    
    return user.permissions.includes(permissionId);
  };

  // Auth actions
  const login = async (emailOrUsername: string, password: string): Promise<void> => {
    setLocalLoading(true);
    try {
      // Check for rate limiting
      const lastLoginAttempt = sessionStorage.getItem('last_login_attempt_auth');
      const now = Date.now();
      if (lastLoginAttempt) {
        const timeSinceLastAttempt = now - parseInt(lastLoginAttempt);
        if (timeSinceLastAttempt < 2000) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
      sessionStorage.setItem('last_login_attempt_auth', now.toString());
      
      // Clear any login error state
      sessionStorage.removeItem('auth_login_error');
      
      try {
        const result = await reduxAuthService.login(emailOrUsername, password);
        // Check if user role exists in our enum to prevent type errors
        const userRole = result.user.role as UserRole;
        if (!userRole) {
          console.error('AuthContext: Invalid user role received:', result.user.role);
          throw new Error('Invalid user role received from server');
        }
        
        // Get valid route for the role
        const targetRoute = getDefaultRouteForRole(userRole);
        // Auth state will be automatically updated via Redux
        // No need to manually set any state here
        
        // Small delay to ensure Redux state is updated before navigation
        setTimeout(() => {
          // Use a safe navigation pattern with try/catch to prevent navigation errors
          try {
            navigate(targetRoute);
          } catch (navError) {
            console.error('AuthContext: Navigation error:', navError);
            // Fallback to root if navigation fails
            navigate('/');
          }
        }, 500); // Increased delay to ensure state is properly updated
        
      } catch (loginError: any) {
        console.error('AuthContext: Error during Redux login:', loginError);
        
        // Record the error to prevent looping
        sessionStorage.setItem('auth_login_error', loginError.message || 'Unknown error');
        
        throw loginError;
      }
    } catch (error: any) {
      console.error('AuthContext: Login error:', error);
      
      // Error state is handled by reduxAuthService
      // We just need to throw the error to propagate it
      throw error;
    } finally {
      setLocalLoading(false);
    }
  };

  const logout = (): void => {
    reduxAuthService.logout();
  };

  const refreshUser = async (): Promise<void> => {
    try {
      // Check if we've refreshed recently
      const lastRefresh = sessionStorage.getItem('last_manual_refresh');
      const now = Date.now();
      
      if (lastRefresh) {
        const timeSinceRefresh = now - parseInt(lastRefresh);
        const MIN_REFRESH_INTERVAL = 10000; // 10 seconds
        
        if (timeSinceRefresh < MIN_REFRESH_INTERVAL) {
          return;
        }
      }
      
      sessionStorage.setItem('last_manual_refresh', now.toString());
      await reduxAuthService.getMe();
    } catch (error) {
      console.error('User refresh error:', error);
    }
  };
  
  const checkAuthState = () => {
    // Check current auth state for debugging
    return {
      isAuthenticated: !!user,
      tokenExists: !!token,
      userExists: !!user,
      isLoading: reduxLoading || localLoading
    };
  };

  // Combine Redux loading state with local loading state
  const isLoading = reduxLoading || localLoading;

  const contextValue: AuthContextType = {
    user: user as User | null,
    login,
    logout,
    isLoading,
    hasAccess,
    hasPermission,
    refreshUser,
    checkAuthState
  };

  if (!rehydrated) return null; // Atau tampilkan spinner jika ingin

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};
