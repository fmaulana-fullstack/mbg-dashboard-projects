import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Loader2, RefreshCw } from 'lucide-react';
import { useGlobalLoading } from '@/contexts/GlobalLoadingContext';

// ============================================================================
// GLOBAL LOADING OVERLAY COMPONENT
// ============================================================================

export const GlobalLoadingOverlay: React.FC = () => {
  const { state } = useGlobalLoading();
  const [isVisible, setIsVisible] = useState(state.isLoading);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    if (state.isLoading) {
      setIsVisible(true);
      setFadeOut(false);
    } else if (isVisible) {
      setFadeOut(true);
      const timeout = setTimeout(() => {
        setIsVisible(false);
        setFadeOut(false);
      }, 300); // durasi fade-out
      return () => clearTimeout(timeout);
    }
  }, [state.isLoading]);

  if (!isVisible) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-[9999] flex items-center justify-center bg-background/80 backdrop-blur-sm transition-opacity duration-300',
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      )}
    >
      <div className="flex flex-col items-center gap-4 p-8 bg-card border rounded-lg shadow-lg max-w-sm mx-4">
        {/* Loading Icon */}
        <div className="relative">
          {state.type === 'overlay' ? (
            <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          ) : (
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
          )}
          {/* Progress Indicator */}
          {state.progress !== undefined && state.progress > 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <RefreshCw className="w-6 h-6 text-primary animate-pulse" />
            </div>
          )}
        </div>

        {/* Message */}
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground mb-1">
            {state.message}
          </h3>
          <p className="text-sm text-muted-foreground">
            Please wait while we process your request
          </p>
        </div>

        {/* Progress Bar - Always show when loading */}
        <div className="w-full max-w-xs">
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${state.progress || 0}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground text-center mt-1">
            {Math.round(state.progress || 0)}%
          </p>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE TRANSITION OVERLAY
// ============================================================================

interface PageTransitionOverlayProps {
  isVisible: boolean;
  message?: string;
}

export const PageTransitionOverlay: React.FC<PageTransitionOverlayProps> = ({
  isVisible,
  message = 'Loading page...'
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center bg-background/60 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 p-6 bg-card border rounded-lg shadow-lg">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <p className="text-sm font-medium text-foreground">{message}</p>
      </div>
    </div>
  );
};

// ============================================================================
// MODULE LOADING OVERLAY
// ============================================================================

interface ModuleLoadingOverlayProps {
  isVisible: boolean;
  moduleName?: string;
}

export const ModuleLoadingOverlay: React.FC<ModuleLoadingOverlayProps> = ({
  isVisible,
  moduleName = 'module'
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[9997] flex items-center justify-center bg-background/40 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-3 p-6 bg-card border rounded-lg shadow-lg">
        <div className="w-10 h-10 border-3 border-primary/20 border-t-primary rounded-full animate-spin" />
        <div className="text-center">
          <p className="text-sm font-medium text-foreground">
            Loading {moduleName}...
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Preparing your data
          </p>
        </div>
      </div>
    </div>
  );
}; 