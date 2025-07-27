import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

// ============================================================================
// PREFETCH HOOK
// ============================================================================

export const usePrefetch = () => {
  const queryClient = useQueryClient();

  // ============================================================================
  // PREFETCH PRODUCTS
  // ============================================================================

  const prefetchProducts = useCallback(async () => {
    try {
      await queryClient.prefetchQuery({
        queryKey: ['products'],
        queryFn: async () => {
          const { getProducts } = await import('@/services/productService');
          return getProducts();
        },
        staleTime: 5 * 60 * 1000, // 5 minutes
      });
    } catch (error) {
      }
  }, [queryClient]);

  // ============================================================================
  // PREFETCH SUPPLIERS
  // ============================================================================

  const prefetchSuppliers = useCallback(async () => {
    try {
      await queryClient.prefetchQuery({
        queryKey: ['suppliers'],
        queryFn: async () => {
          const { getSuppliers } = await import('@/services/supplierService');
          return getSuppliers();
        },
        staleTime: 10 * 60 * 1000, // 10 minutes
      });
    } catch (error) {
      }
  }, [queryClient]);

  // ============================================================================
  // PREFETCH PURCHASE DATA
  // ============================================================================

  const prefetchPurchaseData = useCallback(async () => {
    try {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: ['purchaseRequests'],
          queryFn: async () => {
            const { getPurchaseRequests } = await import('@/services/purchaseRequestService');
            return getPurchaseRequests();
          },
          staleTime: 2 * 60 * 1000, // 2 minutes
        }),
        queryClient.prefetchQuery({
          queryKey: ['purchaseOrders'],
          queryFn: async () => {
            const { getPurchaseOrders } = await import('@/services/purchaseOrderService');
            return getPurchaseOrders();
          },
          staleTime: 2 * 60 * 1000, // 2 minutes
        }),
        queryClient.prefetchQuery({
          queryKey: ['goodsReceiptNotes'],
          queryFn: async () => {
            const { getGoodsReceiptNotes } = await import('@/services/goodsReceiptNoteService');
            return getGoodsReceiptNotes();
          },
          staleTime: 2 * 60 * 1000, // 2 minutes
        }),
      ]);
    } catch (error) {
      }
  }, [queryClient]);

  // ============================================================================
  // PREFETCH SALES DATA
  // ============================================================================

  const prefetchSalesData = useCallback(async () => {
    try {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: ['salesOrders'],
          queryFn: async () => {
            const { getSalesOrders } = await import('@/services/salesOrderService');
            return getSalesOrders();
          },
          staleTime: 2 * 60 * 1000, // 2 minutes
        }),
        queryClient.prefetchQuery({
          queryKey: ['deliveryNotes'],
          queryFn: async () => {
            const { getDeliveryNotes } = await import('@/services/deliveryNoteService');
            return getDeliveryNotes();
          },
          staleTime: 2 * 60 * 1000, // 2 minutes
        }),
      ]);
    } catch (error) {
      }
  }, [queryClient]);

  // ============================================================================
  // PREFETCH INVENTORY DATA
  // ============================================================================

  const prefetchInventoryData = useCallback(async () => {
    try {
      await Promise.all([
        queryClient.prefetchQuery({
          queryKey: ['inventoryItems'],
          queryFn: async () => {
            const { getInventoryItems } = await import('@/services/inventoryItemService');
            return getInventoryItems();
          },
          staleTime: 1 * 60 * 1000, // 1 minute
        }),
        queryClient.prefetchQuery({
          queryKey: ['stockMovements'],
          queryFn: async () => {
            const { getStockMovements } = await import('@/services/stockMovementService');
            return getStockMovements();
          },
          staleTime: 1 * 60 * 1000, // 1 minute
        }),
        queryClient.prefetchQuery({
          queryKey: ['warehouses'],
          queryFn: async () => {
            const { getWarehouses } = await import('@/services/warehouseService');
            return getWarehouses();
          },
          staleTime: 5 * 60 * 1000, // 5 minutes
        }),
      ]);
    } catch (error) {
      }
  }, [queryClient]);

  // ============================================================================
  // PREFETCH REPORTS DATA
  // ============================================================================

  const prefetchReportsData = useCallback(async () => {
    try {
      await Promise.all([
        prefetchProducts(),
        prefetchPurchaseData(),
        prefetchSalesData(),
        prefetchInventoryData(),
      ]);
    } catch (error) {
      }
  }, [prefetchProducts, prefetchPurchaseData, prefetchSalesData, prefetchInventoryData]);

  // ============================================================================
  // PREFETCH BY MODULE
  // ============================================================================

  const prefetchByModule = useCallback(async (moduleName: string) => {
    switch (moduleName.toLowerCase()) {
      case 'products':
        await prefetchProducts();
        break;
      case 'purchase':
        await prefetchPurchaseData();
        break;
      case 'sales':
        await prefetchSalesData();
        break;
      case 'inventory':
        await prefetchInventoryData();
        break;
      case 'reports':
        await prefetchReportsData();
        break;
      default:
        // Prefetch common data for any module
        await Promise.all([
          prefetchProducts(),
          prefetchSuppliers(),
        ]);
    }
  }, [prefetchProducts, prefetchSuppliers, prefetchPurchaseData, prefetchSalesData, prefetchInventoryData, prefetchReportsData]);

  return {
    prefetchProducts,
    prefetchSuppliers,
    prefetchPurchaseData,
    prefetchSalesData,
    prefetchInventoryData,
    prefetchReportsData,
    prefetchByModule,
  };
}; 