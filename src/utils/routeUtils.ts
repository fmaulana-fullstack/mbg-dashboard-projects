import { UserRole } from '@/contexts/AuthContext';
import { MODULES, getModulesForRole } from '@/lib/modules';

/**
 * Get the default landing page route for a user based on their role
 * This ensures users are directed to the most relevant page after login
 * based on their role and permissions.
 * 
 * @param role The user role
 * @returns The route to redirect to after login
 */
export const getDefaultRouteForRole = (role: UserRole): string => {
  // For superadmin, always go to the main dashboard
  if (role === 'superadmin') {
    return '/';
  }
  
  // For each role, determine the most appropriate landing page
  switch(role) {
    case 'koperasi':
      // Koperasi users likely want to see financial overview
      return '/';
    
    case 'dapur':
      // Dapur users should go to main dashboard (will show DapurDashboard)
      return '/';
      
    case 'ahligizi':
      // Ahli gizi should go to main dashboard (will show AhliGiziDashboard)
      return '/';
      
    case 'akunting':
      // Akunting should go to main dashboard (will be routed based on entityType)
      return '/';
      
    case 'supplier':
      // Suppliers primarily care about purchase orders
      return '/purchase';
      
    case 'sekolah':
      // Schools primarily care about their orders
      return '/';
      
    default:
      // Fallback to main dashboard
      return '/';
  }
};

/**
 * Get all accessible modules for a specific role
 * Useful for building navigation and checking permissions
 * 
 * @param role The user role
 * @returns Array of module ids that the user can access
 */
export const getAccessibleModulesForRole = (role: UserRole): string[] => {
  const modules = getModulesForRole(role);
  return modules.map(module => module.id);
};

/**
 * Utility function for consistent navigation throughout the app
 * Can be used for quick actions, sidebar navigation, or any other navigation
 * 
 * @param navigate The navigate function from react-router-dom
 * @param route The target route
 * @param options Additional navigation options
 */
export const navigateTo = (
  navigate: (path: string, options?: object) => void, 
  route: string, 
  options?: { 
    replace?: boolean, 
    source?: string, 
    data?: any 
  }
) => {
  if (!route) return;
  
  // Default options
  const { replace = false, source = 'action', data = {} } = options || {};
  
  // Check if already on this route
  if (window.location.pathname === route) {
    // Still update the state to trigger any listeners
    window.history.replaceState(
      { ...window.history.state, refresh: true, timestamp: Date.now() },
      '',
      route
    );
    return;
  }
  
  // Perform navigation with context info
  navigate(route, {
    replace,
    state: {
      from: source,
      timestamp: Date.now(),
      ...data
    }
  });
};
