import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export const useProtectedRoute = (requiredRoles?: string[]) => {
  const { user, isLoading, refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      if (!isLoading) {
        if (!user) {
          navigate('/login', { replace: true });
        } else if (requiredRoles && !requiredRoles.includes(user.role)) {
          navigate('/', { replace: true });
        }
      }
    };

    checkAuth();
  }, [user, isLoading, navigate, requiredRoles]);

  // Auto-refresh user data when component mounts
  useEffect(() => {
    if (user) {
      refreshUser().catch(() => {
        navigate('/login', { replace: true });
      });
    }
  }, []);

  return { isLoading, user };
};

export default useProtectedRoute;
