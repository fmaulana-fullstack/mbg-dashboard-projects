import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';

// ============================================================================
// TYPES
// ============================================================================

interface GlobalLoadingState {
  isLoading: boolean;
  message: string;
  progress?: number;
  type: 'overlay' | 'spinner' | 'skeleton';
}

interface GlobalLoadingContextType {
  state: GlobalLoadingState;
  startLoading: (message?: string, type?: GlobalLoadingState['type']) => void;
  stopLoading: () => void;
  setProgress: (progress: number) => void;
  setMessage: (message: string) => void;
  withLoading: <T>(asyncFn: () => Promise<T>, message?: string) => Promise<T>;
}

// ============================================================================
// CONTEXT
// ============================================================================

const GlobalLoadingContext = createContext<GlobalLoadingContextType | undefined>(undefined);

// ============================================================================
// PROVIDER
// ============================================================================

interface GlobalLoadingProviderProps {
  children: ReactNode;
}

export const GlobalLoadingProvider: React.FC<GlobalLoadingProviderProps> = ({ children }) => {
  const [state, setState] = useState<GlobalLoadingState>({
    isLoading: false,
    message: 'Loading...',
    type: 'overlay',
    progress: 0
  });

  const startLoading = useCallback((message = 'Loading...', type: GlobalLoadingState['type'] = 'overlay') => {
    setState({
      isLoading: true,
      message,
      type,
      progress: 0
    });
  }, []);

  const stopLoading = useCallback(() => {
    setState(prev => ({
      ...prev,
      isLoading: false,
      progress: 100
    }));
  }, []);

  const setProgress = useCallback((progress: number) => {
    setState(prev => ({
      ...prev,
      progress: Math.min(100, Math.max(0, progress))
    }));
  }, []);

  const setMessage = useCallback((message: string) => {
    setState(prev => ({
      ...prev,
      message
    }));
  }, []);

  const withLoading = useCallback(async <T,>(
    asyncFn: () => Promise<T>,
    message = 'Processing...'
  ): Promise<T> => {
    try {
      startLoading(message);
      
      // Start progress simulation
      let progress = 0;
      const progressInterval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress < 90) {
          setProgress(Math.min(progress, 90));
        }
      }, 200);
      
      const result = await asyncFn();
      
      // Clear interval and set to 100%
      clearInterval(progressInterval);
      setProgress(100);
      
      // Small delay to show 100% before stopping
      setTimeout(() => {
        stopLoading();
      }, 200);
      
      return result;
    } catch (error) {
      stopLoading();
      throw error;
    }
  }, [startLoading, stopLoading, setProgress]);

  const contextValue: GlobalLoadingContextType = {
    state,
    startLoading,
    stopLoading,
    setProgress,
    setMessage,
    withLoading
  };

  return (
    <GlobalLoadingContext.Provider value={contextValue}>
      {children}
    </GlobalLoadingContext.Provider>
  );
};

// ============================================================================
// HOOK
// ============================================================================

export const useGlobalLoading = () => {
  const context = useContext(GlobalLoadingContext);
  if (context === undefined) {
    throw new Error('useGlobalLoading must be used within a GlobalLoadingProvider');
  }
  return context;
}; 