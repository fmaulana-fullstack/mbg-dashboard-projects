/**
 * Loading Example Component
 * Demonstrates various loading states and error handling patterns
 */

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LoadingSpinner, 
  PageLoading, 
  Skeleton, 
  TableSkeleton, 
  CardSkeleton,
  ButtonLoading,
  OverlayLoading,
  ProgressLoading 
} from '@/components/ui/loading';
import { ErrorAlert, NetworkError } from '@/components/ui/error-boundary';
import { useLoading, useFormLoading, useDataLoading } from '@/hooks/useLoading';

// ============================================================================
// BASIC LOADING EXAMPLE
// ============================================================================

const BasicLoadingExample = () => {
  const { isLoading, startLoading, stopLoading, setError, error } = useLoading();

  const handleLoadData = async () => {
    startLoading('Loading data...');
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      stopLoading('Data loaded successfully!');
    } catch (err) {
      setError('Failed to load data');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Loading Example</CardTitle>
        <CardDescription>
          Simple loading state management with error handling
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleLoadData} disabled={isLoading}>
          {isLoading ? <ButtonLoading size="sm" /> : 'Load Data'}
        </Button>
        
        {error && (
          <ErrorAlert error={error} onDismiss={() => setError('')} />
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// FORM LOADING EXAMPLE
// ============================================================================

const FormLoadingExample = () => {
  const { isSubmitting, submitForm } = useFormLoading();
  const [formData, setFormData] = useState({ name: '', email: '' });

  const handleSubmit = async () => {
    const result = await submitForm(
      async () => {
        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1500));
        return { success: true };
      },
      {
        startMessage: 'Submitting form...',
        successMessage: 'Form submitted successfully!',
        errorMessage: 'Failed to submit form'
      }
    );

    if (result) {
      setFormData({ name: '', email: '' });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Form Loading Example</CardTitle>
        <CardDescription>
          Form submission with loading states
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            className="w-full p-2 border rounded"
            disabled={isSubmitting}
          />
        </div>
        
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? <ButtonLoading size="sm" /> : 'Submit Form'}
        </Button>
      </CardContent>
    </Card>
  );
};

// ============================================================================
// DATA LOADING EXAMPLE
// ============================================================================

const DataLoadingExample = () => {
  const { data, isLoading, error, loadData, refreshData } = useDataLoading<string[]>();

  const handleLoadData = () => {
    loadData(
      async () => {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        return ['Item 1', 'Item 2', 'Item 3', 'Item 4', 'Item 5'];
      },
      {
        startMessage: 'Loading items...',
        successMessage: 'Items loaded successfully!',
        errorMessage: 'Failed to load items'
      }
    );
  };

  const handleRefresh = () => {
    refreshData(
      async () => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return ['Refreshed Item 1', 'Refreshed Item 2', 'Refreshed Item 3'];
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data Loading Example</CardTitle>
        <CardDescription>
          Data fetching with loading states and error handling
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={handleLoadData} disabled={isLoading}>
            Load Data
          </Button>
          <Button onClick={handleRefresh} disabled={isLoading} variant="outline">
            Refresh
          </Button>
        </div>

        {isLoading && <LoadingSpinner text="Loading data..." />}
        
        {error && (
          <ErrorAlert error={error} />
        )}

        {data && (
          <div className="space-y-2">
            <h4 className="font-medium">Loaded Items:</h4>
            <ul className="list-disc list-inside space-y-1">
              {data.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// SKELETON LOADING EXAMPLE
// ============================================================================

const SkeletonLoadingExample = () => {
  const [showSkeletons, setShowSkeletons] = useState(false);

  const handleToggleSkeletons = () => {
    setShowSkeletons(true);
    setTimeout(() => setShowSkeletons(false), 3000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Skeleton Loading Example</CardTitle>
        <CardDescription>
          Skeleton loading states for better UX
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleToggleSkeletons}>
          Show Skeletons for 3 seconds
        </Button>

        {showSkeletons ? (
          <div className="space-y-4">
            <CardSkeleton />
            <TableSkeleton rows={3} columns={4} />
            <Skeleton className="h-20" count={2} />
          </div>
        ) : (
          <div className="space-y-4">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold">Real Content</h3>
                <p className="text-muted-foreground">This is the actual content that would be displayed.</p>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// PROGRESS LOADING EXAMPLE
// ============================================================================

const ProgressLoadingExample = () => {
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleStartProgress = () => {
    setIsLoading(true);
    setProgress(0);
    
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsLoading(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Loading Example</CardTitle>
        <CardDescription>
          Progress tracking with percentage display
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleStartProgress} disabled={isLoading}>
          Start Progress
        </Button>

        {isLoading && (
          <ProgressLoading 
            progress={progress} 
            message="Processing data..." 
          />
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// OVERLAY LOADING EXAMPLE
// ============================================================================

const OverlayLoadingExample = () => {
  const [showOverlay, setShowOverlay] = useState(false);

  const handleShowOverlay = () => {
    setShowOverlay(true);
    setTimeout(() => setShowOverlay(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overlay Loading Example</CardTitle>
        <CardDescription>
          Full-screen overlay loading with backdrop
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleShowOverlay}>
          Show Overlay Loading
        </Button>

        <OverlayLoading 
          isVisible={showOverlay}
          message="Processing your request..."
          backdrop={true}
        />
      </CardContent>
    </Card>
  );
};

// ============================================================================
// NETWORK ERROR EXAMPLE
// ============================================================================

const NetworkErrorExample = () => {
  const [showError, setShowError] = useState(false);

  const handleShowError = () => {
    setShowError(true);
  };

  const handleRetry = () => {
    setShowError(false);
    // Simulate retry logic
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Network Error Example</CardTitle>
        <CardDescription>
          Network error handling with retry functionality
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleShowError}>
          Show Network Error
        </Button>

        {showError && (
          <NetworkError 
            onRetry={handleRetry}
            message="Connection lost. Please check your internet connection."
          />
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const LoadingExample = () => {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold">Loading States & Error Handling</h1>
        <p className="text-muted-foreground mt-2">
          Examples of various loading patterns and error handling in the MBG Food ERP
        </p>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="basic">Basic</TabsTrigger>
          <TabsTrigger value="form">Form</TabsTrigger>
          <TabsTrigger value="data">Data</TabsTrigger>
          <TabsTrigger value="skeleton">Skeleton</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="overlay">Overlay</TabsTrigger>
          <TabsTrigger value="error">Error</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <BasicLoadingExample />
        </TabsContent>

        <TabsContent value="form" className="space-y-4">
          <FormLoadingExample />
        </TabsContent>

        <TabsContent value="data" className="space-y-4">
          <DataLoadingExample />
        </TabsContent>

        <TabsContent value="skeleton" className="space-y-4">
          <SkeletonLoadingExample />
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <ProgressLoadingExample />
        </TabsContent>

        <TabsContent value="overlay" className="space-y-4">
          <OverlayLoadingExample />
        </TabsContent>

        <TabsContent value="error" className="space-y-4">
          <NetworkErrorExample />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LoadingExample; 