import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { getDefaultRouteForRole } from '@/utils/routeUtils';

/**
 * Hook to handle redirecting users to the right place based on authentication status
 * This can be used in components like AppContent to manage authentication-based navigation
 */
export function useAuthRedirect() {
  const { user, checkAuthState } = useAuth();
  const navigate = useNavigate();
  
  // Use ref to track if we've already performed a redirect to avoid loops
  const hasRedirected = useRef(false);
  
  useEffect(() => {
    // Skip if we've already redirected in this session
    if (hasRedirected.current) {
      return;
    }
    
    // Check current auth state
    const authState = checkAuthState();
    // Check if we're in an authentication loop
    const authLoopCount = parseInt(sessionStorage.getItem('auth_redirect_count') || '0', 10);
    if (authLoopCount > 5) {
      sessionStorage.removeItem('auth_redirect_count');
      sessionStorage.removeItem('redirect_after_login');
      return;
    }
    
    // Remember the current URL to redirect back after login if needed
    const currentPath = window.location.pathname;
    const isLoginPage = currentPath === '/login' || currentPath.includes('/login');
    
    // If logged in but on login page, redirect to appropriate dashboard
    if (user && isLoginPage) {
      const targetRoute = getDefaultRouteForRole(user.role);
      navigate(targetRoute);
      hasRedirected.current = true;
      sessionStorage.setItem('auth_redirect_count', (authLoopCount + 1).toString());
      return;
    }
    
    // If not authenticated and not on login page, save the current path and redirect
    if (!authState.isAuthenticated && !authState.isLoading && !isLoginPage) {
      // Only save meaningful paths, not root or other special pages
      if (currentPath !== '/' && currentPath !== '/404' && currentPath !== '/unauthorized') {
        sessionStorage.setItem('redirect_after_login', currentPath);
      }
      navigate('/login');
      hasRedirected.current = true;
      sessionStorage.setItem('auth_redirect_count', (authLoopCount + 1).toString());
      return;
    }
    
    // If authenticated and we have a saved redirect path, go there
    if (user && !isLoginPage) {
      const savedPath = sessionStorage.getItem('redirect_after_login');
      if (savedPath && savedPath !== '/' && savedPath !== '/login') {
        sessionStorage.removeItem('redirect_after_login');
        navigate(savedPath);
        hasRedirected.current = true;
        sessionStorage.setItem('auth_redirect_count', (authLoopCount + 1).toString());
        return;
      }
    }
    
    // Reset the count if we didn't need to redirect
    sessionStorage.removeItem('auth_redirect_count');
  }, [user, navigate, checkAuthState]);
  
  return { isAuthenticated: !!user };
}
