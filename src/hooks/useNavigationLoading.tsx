import { useEffect, useState } from 'react';
import { useLocation, useNavigation } from 'react-router-dom';
import { useGlobalLoading } from '@/contexts/GlobalLoadingContext';

// ============================================================================
// NAVIGATION LOADING HOOK
// ============================================================================

export const useNavigationLoading = () => {
  const location = useLocation();
  const navigation = useNavigation();
  const { startLoading, stopLoading } = useGlobalLoading();
  const [isNavigating, setIsNavigating] = useState(false);

  // Detect navigation state changes
  useEffect(() => {
    if (navigation.state === 'loading') {
      setIsNavigating(true);
      startLoading('Loading page...', 'overlay');
    } else {
      setIsNavigating(false);
      stopLoading();
    }
  }, [navigation.state, startLoading, stopLoading]);

  // Detect location changes (for cases where navigation state doesn't trigger)
  useEffect(() => {
    const handleLocationChange = () => {
      setIsNavigating(true);
      startLoading('Loading page...', 'overlay');
      
      // Stop loading after a short delay to ensure smooth transition
      setTimeout(() => {
        setIsNavigating(false);
        stopLoading();
      }, 300);
    };

    // Only trigger on actual location changes, not initial load
    if (location.pathname !== '/') {
      handleLocationChange();
    }
  }, [location.pathname, startLoading, stopLoading]);

  return {
    isNavigating,
    navigationState: navigation.state
  };
};

// ============================================================================
// MODULE LOADING HOOK
// ============================================================================

export const useModuleLoading = (moduleName: string) => {
  const { startLoading, stopLoading, setProgress } = useGlobalLoading();
  const [isLoading, setIsLoading] = useState(false);

  const startModuleLoading = (message?: string) => {
    setIsLoading(true);
    startLoading(message || `Loading ${moduleName}...`, 'overlay');
    setProgress(0);
  };

  const stopModuleLoading = () => {
    setIsLoading(false);
    setProgress(100);
    stopLoading();
  };

  const withModuleLoading = async <T,>(
    asyncFn: () => Promise<T>,
    message?: string
  ): Promise<T> => {
    try {
      startModuleLoading(message);
      
      // Start progress simulation
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 15; // Random increment between 0-15%
        if (progress < 90) { // Don't go above 90% until completion
          setProgress(Math.min(progress, 90));
        }
      }, 200);

      const result = await asyncFn();
      
      // Clear interval and set to 100%
      clearInterval(progressInterval);
      setProgress(100);
      
      // Small delay to show 100% before stopping
      setTimeout(() => {
        stopModuleLoading();
      }, 200);
      
      return result;
    } catch (error) {
      stopModuleLoading();
      throw error;
    }
  };

  return {
    isLoading,
    startModuleLoading,
    stopModuleLoading,
    withModuleLoading
  };
};

// ============================================================================
// DATA FETCHING LOADING HOOK
// ============================================================================

export const useDataFetchingLoading = () => {
  const { startLoading, stopLoading, setProgress } = useGlobalLoading();
  const [isFetching, setIsFetching] = useState(false);

  const startFetching = (message = 'Loading data...') => {
    setIsFetching(true);
    startLoading(message, 'overlay');
  };

  const stopFetching = () => {
    setIsFetching(false);
    stopLoading();
  };

  const updateProgress = (progress: number, message?: string) => {
    setProgress(progress);
    if (message) {
      // Update message if provided
    }
  };

  const withFetching = async <T,>(
    asyncFn: () => Promise<T>,
    message = 'Loading data...'
  ): Promise<T> => {
    try {
      startFetching(message);
      const result = await asyncFn();
      stopFetching();
      return result;
    } catch (error) {
      stopFetching();
      throw error;
    }
  };

  return {
    isFetching,
    startFetching,
    stopFetching,
    updateProgress,
    withFetching
  };
}; 