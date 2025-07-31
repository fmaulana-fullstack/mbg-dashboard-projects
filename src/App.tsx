/**
 * MBG Food ERP Frontend - Main Application Component
 * Professional React application with comprehensive error handling and loading states
 * 
 * @version 2.0.0
 * @author MBG Food Team
 */

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { getDefaultRouteForRole } from "@/utils/routeUtils";
import { useAuthRedirect } from "@/hooks/useAuthRedirect"; 
import { useEffect, Suspense } from "react";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { GlobalLoadingProvider } from "@/contexts/GlobalLoadingContext";
import { GlobalLoadingOverlay } from "@/components/ui/GlobalLoadingOverlay";
import LoginForm from "@/components/LoginForm";
import Layout from "@/components/Layout";

// Redux and Redux Persist
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store";

// Import token debugging utilities (will be available in browser console)
import "@/utils/tokenDebug";
import "@/utils/tokenValidator";
import "@/utils/sessionManager";

// Import components with lazy loading
import { lazy } from "react";
import { PageLoading } from "@/components/ui/loading";
import ErrorBoundary from "@/components/ErrorBoundary";

// Lazy load components for better performance
const Dashboard = lazy(() => import("@/components/Dashboard"));
const UserManagement = lazy(() => import("@/components/admin/UserManagement"));
const EntityManagement = lazy(() => import("@/components/admin/EntityManagement"));
const ModuleSettings = lazy(() => import("@/components/admin/ModuleSettings"));
const SalesManagementModule = lazy(() => import("@/components/modules/SalesManagementModule"));
const PurchaseModule = lazy(() => import("@/components/modules/PurchaseModule"));
const CustomerOrderModule = lazy(() => import("@/components/modules/CustomerOrderModule"));
const ProductModule = lazy(() => import("@/components/modules/ProductModule"));
const InventoryModule = lazy(() => import("@/components/modules/InventoryModule"));
const WarehouseModule = lazy(() => import("@/components/modules/WarehouseModule"));
const ReportsModule = lazy(() => import("@/components/modules/ReportsModule"));
const AssetManagementModule = lazy(() => import("@/components/modules/AssetManagement"));
const AccountsPayableModule = lazy(() => import("@/components/modules/AccountsPayableModule"));
const AccountsReceivableModule = lazy(() => import("@/components/modules/AccountsReceivableModule"));
const InvoiceModule = lazy(() => import("@/components/modules/InvoiceModule"));
const DeliveryNoteModule = lazy(() => import("@/components/modules/DeliveryNoteModule"));
const ManufacturingModule = lazy(() => import("@/components/modules/ManufacturingModule"));
const AhliGiziModule = lazy(() => import("@/components/modules/AhliGiziModule"));
const DapurModule = lazy(() => import("@/components/modules/DapurModule"));
// const PrinterSettingsPage = lazy(() => import("./pages/printer-settings"));
const FinancialDashboardPage = lazy(() => import("./pages/FinancialDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

// ============================================================================
// QUERY CLIENT CONFIGURATION
// ============================================================================

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error: any) => {
        // Don't retry on 4xx errors
        if (error?.response?.status >= 400 && error?.response?.status < 500) {
          return false;
        }
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1,
    },
  },
});

// ============================================================================
// COMPONENT WRAPPER WITH ERROR BOUNDARY
// ============================================================================

const ComponentWrapper = ({ children }: { children: React.ReactNode }) => (
  <ErrorBoundary>
    <Suspense fallback={<PageLoading message="Loading component..." />}>
      {children}
    </Suspense>
  </ErrorBoundary>
);

// ============================================================================
// AUTHENTICATED ROUTES COMPONENT
// ============================================================================

const AuthenticatedRoutes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to default route if on root
  useEffect(() => {
    if (location.pathname === "/") {
      const defaultRoute = getDefaultRouteForRole(user?.role);
      if (defaultRoute && defaultRoute !== "/") {
        navigate(defaultRoute, { replace: true });
      }
    }
  }, [location.pathname, user?.role, navigate]);

  return (
    <Layout>
      <Routes>
        {/* Dashboard */}
        <Route
          path="/"
          element={
            <ComponentWrapper>
              <Dashboard />
            </ComponentWrapper>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/users"
          element={
            <ComponentWrapper>
              <UserManagement />
            </ComponentWrapper>
          }
        />
        <Route
          path="/admin/entities"
          element={
            <ComponentWrapper>
              <EntityManagement />
            </ComponentWrapper>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ComponentWrapper>
              <ModuleSettings />
            </ComponentWrapper>
          }
        />

        {/* Business Modules */}
        <Route
          path="/purchase"
          element={
            <ComponentWrapper>
              <PurchaseModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/sales"
          element={
            <ComponentWrapper>
              <CustomerOrderModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/sales-management"
          element={
            <ComponentWrapper>
              <SalesManagementModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/products"
          element={
            <ComponentWrapper>
              <ProductModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/inventory"
          element={
            <ComponentWrapper>
              <InventoryModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/warehouse"
          element={
            <ComponentWrapper>
              <WarehouseModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/reports"
          element={
            <ComponentWrapper>
              <ReportsModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/assets"
          element={
            <ComponentWrapper>
              <AssetManagementModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/accounts-payable"
          element={
            <ComponentWrapper>
              <AccountsPayableModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/accounts-receivable"
          element={
            <ComponentWrapper>
              <AccountsReceivableModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/invoice"
          element={
            <ComponentWrapper>
              <InvoiceModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/delivery-notes"
          element={
            <ComponentWrapper>
              <DeliveryNoteModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/manufacturing"
          element={
            <ComponentWrapper>
              <ManufacturingModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/ahligizi"
          element={
            <ComponentWrapper>
              <AhliGiziModule />
            </ComponentWrapper>
          }
        />
        <Route
          path="/financial"
          element={
            <ComponentWrapper>
              <FinancialDashboardPage />
            </ComponentWrapper>
          }
        />
        <Route
          path="/dapur"
          element={
            <ComponentWrapper>
              <DapurModule />
            </ComponentWrapper>
          }
        />
        {/* Printer Settings route removed */}
        {/* <Route
          path="/printer-settings"
          element={
            <ComponentWrapper>
              <PrinterSettingsPage />
            </ComponentWrapper>
          }
        /> */}

        {/* Catch all route */}
        <Route
          path="*"
          element={
            <ComponentWrapper>
              <NotFound />
            </ComponentWrapper>
          }
        />
      </Routes>
    </Layout>
  );
};

// ============================================================================
// MAIN APP CONTENT
// ============================================================================

const AppContent = () => {
  const { user, isLoading } = useAuth();

  // If still loading auth state, show professional loading screen
  if (isLoading) {
    return (
      <PageLoading 
        message="Initializing application..." 
        showProgress={true}
      />
    );
  }
  
  return (
    <Routes>
      {/* Public route for login */}
      <Route 
        path="/login" 
        element={
          <ErrorBoundary>
            {!user ? <LoginForm /> : <Navigate to="/" replace />}
          </ErrorBoundary>
        }
      />
      
      {/* Protected routes that require authentication */}
      <Route 
        path="/*" 
        element={
          user ? (
            <AuthenticatedRoutes />
          ) : (
            <>
              {}
              <Navigate to="/login" replace />
            </>
          )
        } 
      />
    </Routes>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const App = () => (
  <ErrorBoundary>
    <Provider store={store}>
      <PersistGate loading={<PageLoading message="Loading application state..." />} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <BrowserRouter>
              <GlobalLoadingProvider>
                <AuthProvider>
                  <AppContent />
                  <GlobalLoadingOverlay />
                </AuthProvider>
              </GlobalLoadingProvider>
            </BrowserRouter>
            <Toaster />
            <Sonner />
          </TooltipProvider>
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  </ErrorBoundary>
);

export default App;
