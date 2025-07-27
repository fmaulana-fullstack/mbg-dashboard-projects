import { useState, useCallback, useRef } from 'react';

// ============================================================================
// LOADING STATE INTERFACE
// ============================================================================

interface LoadingState {
  isLoading: boolean;
  progress: number;
  message: string;
  error: string | null;
}

interface UseLoadingOptions {
  initialMessage?: string;
  autoReset?: boolean;
  resetDelay?: number;
}

// ============================================================================
// MAIN LOADING HOOK
// ============================================================================

export const useLoading = (options: UseLoadingOptions = {}) => {
  const {
    initialMessage = 'Loading...',
    autoReset = false,
    resetDelay = 3000
  } = options;

  const [state, setState] = useState<LoadingState>({
    isLoading: false,
    progress: 0,
    message: initialMessage,
    error: null
  });

  const resetTimeoutRef = useRef<NodeJS.Timeout>();

  // ============================================================================
  // LOADING ACTIONS
  // ============================================================================

  const startLoading = useCallback((message?: string) => {
    setState(prev => ({
      ...prev,
      isLoading: true,
      progress: 0,
      message: message || initialMessage,
      error: null
    }));
  }, [initialMessage]);

  const stopLoading = useCallback((message?: string) => {
    setState(prev => ({
      ...prev,
      isLoading: false,
      progress: 100,
      message: message || 'Completed',
      error: null
    }));

    if (autoReset) {
      resetTimeoutRef.current = setTimeout(() => {
        setState(prev => ({
          ...prev,
          isLoading: false,
          progress: 0,
          message: initialMessage,
          error: null
        }));
      }, resetDelay);
    }
  }, [autoReset, resetDelay, initialMessage]);

  const setProgress = useCallback((progress: number, message?: string) => {
    setState(prev => ({
      ...prev,
      progress: Math.min(100, Math.max(0, progress)),
      message: message || prev.message
    }));
  }, []);

  const setMessage = useCallback((message: string) => {
    setState(prev => ({
      ...prev,
      message
    }));
  }, []);

  const setError = useCallback((error: string) => {
    setState(prev => ({
      ...prev,
      isLoading: false,
      error
    }));
  }, []);

  const reset = useCallback(() => {
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
    }
    
    setState({
      isLoading: false,
      progress: 0,
      message: initialMessage,
      error: null
    });
  }, [initialMessage]);

  // ============================================================================
  // ASYNC WRAPPER
  // ============================================================================

  const withLoading = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    options?: {
      startMessage?: string;
      successMessage?: string;
      errorMessage?: string;
    }
  ): Promise<T> => {
    const {
      startMessage = 'Processing...',
      successMessage = 'Completed successfully',
      errorMessage = 'An error occurred'
    } = options || {};

    try {
      startLoading(startMessage);
      const result = await asyncFn();
      stopLoading(successMessage);
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : errorMessage;
      setError(errorMsg);
      throw error;
    }
  }, [startLoading, stopLoading, setError]);

  // ============================================================================
  // PROGRESS TRACKING
  // ============================================================================

  const trackProgress = useCallback((totalSteps: number) => {
    let currentStep = 0;

    const updateProgress = (stepMessage?: string) => {
      currentStep++;
      const progress = (currentStep / totalSteps) * 100;
      setProgress(progress, stepMessage);
    };

    return updateProgress;
  }, [setProgress]);

  return {
    // State
    ...state,
    
    // Actions
    startLoading,
    stopLoading,
    setProgress,
    setMessage,
    setError,
    reset,
    
    // Utilities
    withLoading,
    trackProgress
  };
};

// ============================================================================
// MULTIPLE LOADING STATES HOOK
// ============================================================================

export const useMultipleLoading = () => {
  const [loadingStates, setLoadingStates] = useState<Record<string, LoadingState>>({});

  const getLoadingState = useCallback((key: string): LoadingState => {
    return loadingStates[key] || {
      isLoading: false,
      progress: 0,
      message: 'Loading...',
      error: null
    };
  }, [loadingStates]);

  const setLoadingState = useCallback((key: string, state: Partial<LoadingState>) => {
    setLoadingStates(prev => ({
      ...prev,
      [key]: {
        ...getLoadingState(key),
        ...state
      }
    }));
  }, [getLoadingState]);

  const startLoading = useCallback((key: string, message?: string) => {
    setLoadingState(key, {
      isLoading: true,
      progress: 0,
      message: message || 'Loading...',
      error: null
    });
  }, [setLoadingState]);

  const stopLoading = useCallback((key: string, message?: string) => {
    setLoadingState(key, {
      isLoading: false,
      progress: 100,
      message: message || 'Completed',
      error: null
    });
  }, [setLoadingState]);

  const setError = useCallback((key: string, error: string) => {
    setLoadingState(key, {
      isLoading: false,
      error
    });
  }, [setLoadingState]);

  const reset = useCallback((key?: string) => {
    if (key) {
      setLoadingStates(prev => {
        const newStates = { ...prev };
        delete newStates[key];
        return newStates;
      });
    } else {
      setLoadingStates({});
    }
  }, []);

  const isLoading = useCallback((key: string) => {
    return getLoadingState(key).isLoading;
  }, [getLoadingState]);

  const hasAnyLoading = useCallback(() => {
    return Object.values(loadingStates).some(state => state.isLoading);
  }, [loadingStates]);

  return {
    // State
    loadingStates,
    
    // Actions
    getLoadingState,
    setLoadingState,
    startLoading,
    stopLoading,
    setError,
    reset,
    
    // Utilities
    isLoading,
    hasAnyLoading
  };
};

// ============================================================================
// FORM LOADING HOOK
// ============================================================================

export const useFormLoading = () => {
  const { isLoading, startLoading, stopLoading, setError } = useLoading({
    initialMessage: 'Submitting...',
    autoReset: true
  });

  const submitForm = useCallback(async <T>(
    submitFn: () => Promise<T>,
    options?: {
      startMessage?: string;
      successMessage?: string;
      errorMessage?: string;
    }
  ): Promise<T | null> => {
    try {
      startLoading(options?.startMessage);
      const result = await submitFn();
      stopLoading(options?.successMessage);
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : (options?.errorMessage || 'Submission failed');
      setError(errorMsg);
      return null;
    }
  }, [startLoading, stopLoading, setError]);

  return {
    isSubmitting: isLoading,
    submitForm
  };
};

// ============================================================================
// DATA LOADING HOOK
// ============================================================================

export const useDataLoading = <T>() => {
  const [data, setData] = useState<T | null>(null);
  const { isLoading, startLoading, stopLoading, setError, error } = useLoading({
    initialMessage: 'Loading data...',
    autoReset: false
  });

  const loadData = useCallback(async (
    dataFn: () => Promise<T>,
    options?: {
      startMessage?: string;
      successMessage?: string;
      errorMessage?: string;
    }
  ) => {
    try {
      startLoading(options?.startMessage);
      const result = await dataFn();
      setData(result);
      stopLoading(options?.successMessage);
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : (options?.errorMessage || 'Failed to load data');
      setError(errorMsg);
      throw error;
    }
  }, [startLoading, stopLoading, setError]);

  const refreshData = useCallback(async (
    dataFn: () => Promise<T>,
    options?: {
      startMessage?: string;
      successMessage?: string;
      errorMessage?: string;
    }
  ) => {
    return loadData(dataFn, {
      startMessage: options?.startMessage || 'Refreshing...',
      successMessage: options?.successMessage || 'Data refreshed',
      errorMessage: options?.errorMessage || 'Failed to refresh data'
    });
  }, [loadData]);

  return {
    data,
    setData,
    isLoading,
    error,
    loadData,
    refreshData
  };
}; 