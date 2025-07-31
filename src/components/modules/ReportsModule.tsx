import React, { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts";
import {
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Warehouse,
  RefreshCw,
  Activity,
  ArrowUpDown,
  BarChart3,
  PieChart as PieChartIcon,
  Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import {
  generateFinancialMetrics,
  generateMonthlySalesData,
} from "@/utils/seeders/financialSeeder";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Import services
import { getSalesOrders } from "@/services/salesOrderService";
import { getPurchaseOrders } from "@/services/purchaseOrderService";
import { getPurchaseRequests } from "@/services/purchaseRequestService";
import { getInventoryItems } from "@/services/inventoryItemService";
import { getStockMovements } from "@/services/stockMovementService";
import { getProducts } from "@/services/productService";
import { getWarehouses } from "@/services/warehouseService";
import { financialReportService } from "@/services/financialReportService";

// Enhanced types for real-time analytics
interface SalesDataItem {
  month: string;
  total: number;
  orders: number;
  growth: number;
}

interface PurchaseDataItem {
  month: string;
  total: number;
  pr: number;
  growth: number;
}

interface FinancialMetrics {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
  cashFlow: number;
  inventoryValue: number;
  currentRatio: number;
  quickRatio: number;
  debtToEquityRatio: number;
  returnOnAssets: number;
  returnOnEquity: number;
  inventoryTurnover: number;
  daysSalesOutstanding: number;
  daysPayableOutstanding: number;
}

interface FlowchartData {
  sales: number;
  purchase: number;
  inventory: number;
  profit: number;
  cashFlow: number;
  efficiency: number;
}

const ReportsModule = () => {
  const [tab, setTab] = useState("summary");
  const [date, setDate] = useState("");
  const [entity, setEntity] = useState("");
  const [exporting, setExporting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Reports");
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // State data laporan
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [stockMovements, setStockMovements] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetrics>({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    profitMargin: 0,
    cashFlow: 0,
    inventoryValue: 0,
    currentRatio: 0,
    quickRatio: 0,
    debtToEquityRatio: 0,
    returnOnAssets: 0,
    returnOnEquity: 0,
    inventoryTurnover: 0,
    daysSalesOutstanding: 0,
    daysPayableOutstanding: 0,
  });
  const [salesData, setSalesData] = useState<SalesDataItem[]>([]);
  const [purchaseData, setPurchaseData] = useState<PurchaseDataItem[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [financialData, setFinancialData] = useState<any[]>([]);

  // State untuk filtered data
  const [filteredSalesOrders, setFilteredSalesOrders] = useState<any[]>([]);
  const [filteredPurchaseOrders, setFilteredPurchaseOrders] = useState<any[]>(
    []
  );
  const [filteredInventory, setFilteredInventory] = useState<any[]>([]);
  const [filteredStockMovements, setFilteredStockMovements] = useState<any[]>(
    []
  );
  const [filteredFinancialMetrics, setFilteredFinancialMetrics] =
    useState<FinancialMetrics | null>(null);

  // Progress state
  const [progress, setProgress] = useState(0);

  // Filter states
  const [inventoryFilter, setInventoryFilter] = useState({
    warehouse: "",
    product: "",
    status: "all",
  });

  const [movementFilter, setMovementFilter] = useState({
    warehouse: "",
    product: "",
    type: "all",
    referenceType: "all",
  });

  // Filter functions
  const filterDataByDate = useCallback(
    (data: any[], dateField: string = "createdAt") => {
      if (!date) return data;

      const filterDate = new Date(date);
      filterDate.setHours(0, 0, 0, 0);

      return data.filter((item: any) => {
        const itemDate = new Date(
          item[dateField] || item.date || item.orderDate
        );
        itemDate.setHours(0, 0, 0, 0);
        return itemDate >= filterDate;
      });
    },
    [date]
  );

  const filterDataByEntity = useCallback(
    (data: any[], entityField: string = "entityType") => {
      if (!entity || entity === "all") return data;

      return data.filter((item: any) => {
        const itemEntity =
          item[entityField] || item.entityType || item.entity?.type;
        return itemEntity === entity;
      });
    },
    [entity]
  );

  const applyFilters = useCallback(() => {
    console.log(
      "ReportsModule: Applying filters - Date:",
      date,
      "Entity:",
      entity
    );

    // Filter sales orders
    let filteredSales = salesOrders;
    filteredSales = filterDataByDate(filteredSales, "createdAt");
    filteredSales = filterDataByEntity(filteredSales, "entityType");
    setFilteredSalesOrders(filteredSales);

    // Filter purchase orders
    let filteredPurchase = purchaseOrders;
    filteredPurchase = filterDataByDate(filteredPurchase, "createdAt");
    filteredPurchase = filterDataByEntity(filteredPurchase, "entityType");
    setFilteredPurchaseOrders(filteredPurchase);

    // Filter inventory with additional filters
    let filteredInv = inventory;
    filteredInv = filterDataByEntity(filteredInv, "entityType");

    // Apply inventory specific filters
    if (inventoryFilter.warehouse) {
      filteredInv = filteredInv.filter((item: any) => {
        const warehouseName =
          item.displayWarehouseName || item.warehouseName || "";
        return warehouseName
          .toLowerCase()
          .includes(inventoryFilter.warehouse.toLowerCase());
      });
    }

    if (inventoryFilter.product) {
      filteredInv = filteredInv.filter((item: any) => {
        const productName =
          item.displayName || item.name || item.productName || "";
        return productName
          .toLowerCase()
          .includes(inventoryFilter.product.toLowerCase());
      });
    }

    if (inventoryFilter.status !== "all") {
      filteredInv = filteredInv.filter((item: any) => {
        if (inventoryFilter.status === "in-stock") {
          return (item.quantity || 0) > 0;
        } else if (inventoryFilter.status === "out-of-stock") {
          return (item.quantity || 0) <= 0;
        }
        return true;
      });
    }

    setFilteredInventory(filteredInv);

    // Filter stock movements with additional filters
    let filteredMovements = stockMovements;
    filteredMovements = filterDataByDate(filteredMovements, "createdAt");
    filteredMovements = filterDataByEntity(filteredMovements, "entityType");

    // Apply movement specific filters
    if (movementFilter.warehouse) {
      filteredMovements = filteredMovements.filter((item: any) => {
        const warehouseName =
          item.displayWarehouseName || item.warehouseName || "";
        return warehouseName
          .toLowerCase()
          .includes(movementFilter.warehouse.toLowerCase());
      });
    }

    if (movementFilter.product) {
      filteredMovements = filteredMovements.filter((item: any) => {
        const productName = item.displayProductName || item.productName || "";
        return productName
          .toLowerCase()
          .includes(movementFilter.product.toLowerCase());
      });
    }

    if (movementFilter.type !== "all") {
      filteredMovements = filteredMovements.filter((item: any) => {
        const movementType = item.type || item.movementType || "";
        return movementType.toLowerCase() === movementFilter.type.toLowerCase();
      });
    }

    if (movementFilter.referenceType !== "all") {
      filteredMovements = filteredMovements.filter((item: any) => {
        const refType = item.referenceType || "";
        return (
          refType.toLowerCase() === movementFilter.referenceType.toLowerCase()
        );
      });
    }

    setFilteredStockMovements(filteredMovements);

    // Process filtered data for charts
    processSalesDataWithData(filteredSales);
    processPurchaseDataWithData(filteredPurchase);

    console.log("ReportsModule: Filtered data counts:", {
      sales: filteredSales.length,
      purchase: filteredPurchase.length,
      inventory: filteredInv.length,
      movements: filteredMovements.length,
    });
  }, [
    date,
    entity,
    salesOrders,
    purchaseOrders,
    inventory,
    stockMovements,
    filterDataByDate,
    filterDataByEntity,
  ]);

  // Check if filters are active
  const isFilterActive =
    date ||
    entity ||
    inventoryFilter.warehouse ||
    inventoryFilter.product ||
    inventoryFilter.status !== "all" ||
    movementFilter.warehouse ||
    movementFilter.product ||
    movementFilter.type !== "all" ||
    movementFilter.referenceType !== "all";

  // Reset filters
  const resetFilters = () => {
    setDate("");
    setEntity("");
    setInventoryFilter({
      warehouse: "",
      product: "",
      status: "all",
    });
    setMovementFilter({
      warehouse: "",
      product: "",
      type: "all",
      referenceType: "all",
    });
    console.log("ReportsModule: All filters reset");
  };

  // Refresh data
  const refreshData = async () => {
    setRefreshing(true);
    try {
      await loadData();
      toast({
        title: "Success",
        description: "Data refreshed successfully",
      });
    } catch (error) {
      console.error("Error refreshing data:", error);
      toast({
        title: "Error",
        description: "Failed to refresh data",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  // Load data with enhanced error handling and realtime updates
  const loadData = async () => {
    try {
      setError(null);
      setProgress(0);

      await withModuleLoading(async () => {
        console.log("ReportsModule: Starting data load...");
        console.log("ReportsModule: User context:", {
          role: user?.role,
          entityType: user?.entityType,
          entityId: user?.entityId,
        });
        setProgress(10);

        // Load all data in parallel with better error handling
        const dataPromises = [
          getSalesOrders().catch((err) => {
            console.error("Error loading sales orders:", err);
            return [];
          }),
          getPurchaseOrders().catch((err) => {
            console.error("Error loading purchase orders:", err);
            return [];
          }),
          getPurchaseRequests().catch((err) => {
            console.error("Error loading purchase requests:", err);
            return [];
          }),
          getInventoryItems().catch((err) => {
            console.error("Error loading inventory items:", err);
            return [];
          }),
          getStockMovements().catch((err) => {
            console.error("Error loading stock movements:", err);
            return [];
          }),
          getProducts().catch((err) => {
            console.error("Error loading products:", err);
            return [];
          }),
          getWarehouses().catch((err) => {
            console.error("Error loading warehouses:", err);
            return [];
          }),
          financialReportService.getDashboardData().catch((err) => {
            console.warn(
              "Error loading financial data, falling back to calculated data:",
              err
            );
            return null;
          }),
        ];

        setProgress(30);

        // Add timeout to prevent hanging requests
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error("Request timeout")), 30000);
        });

        const [
          sales,
          purchase,
          purchaseRequests,
          inventory,
          movement,
          products,
          warehouses,
          financial,
        ] = (await Promise.race([
          Promise.all(dataPromises),
          timeoutPromise,
        ])) as [any[], any[], any[], any[], any[], any[], any[], any];

        setProgress(60);

        // Validate and set data with better error handling
        const validSales = Array.isArray(sales) ? sales : [];
        const validPurchase = Array.isArray(purchase) ? purchase : [];
        const validPurchaseRequests = Array.isArray(purchaseRequests)
          ? purchaseRequests
          : [];
        const validInventory = Array.isArray(inventory) ? inventory : [];
        const validMovement = Array.isArray(movement) ? movement : [];
        const validProducts = Array.isArray(products) ? products : [];
        const validWarehouses = Array.isArray(warehouses) ? warehouses : [];

        console.log("ReportsModule: Data loaded successfully:", {
          sales: validSales.length,
          purchase: validPurchase.length,
          purchaseRequests: validPurchaseRequests.length,
          inventory: validInventory.length,
          movement: validMovement.length,
          products: validProducts.length,
          warehouses: validWarehouses.length,
          financial: !!financial,
        });

        // Set raw data first
        setSalesOrders(validSales);
        setPurchaseOrders(validPurchase);
        setPurchaseRequests(validPurchaseRequests);
        setInventory(validInventory);
        setStockMovements(validMovement);
        setProducts(validProducts);
        setWarehouses(validWarehouses);

        // Calculate financial metrics with improved logic
        let calculatedFinancialMetrics: FinancialMetrics = {
          totalRevenue: 0,
          totalExpenses: 0,
          netProfit: 0,
          profitMargin: 0,
          cashFlow: 0,
          inventoryValue: 0,
          currentRatio: 0,
          quickRatio: 0,
          debtToEquityRatio: 0,
          returnOnAssets: 0,
          returnOnEquity: 0,
          inventoryTurnover: 0,
          daysSalesOutstanding: 0,
          daysPayableOutstanding: 0,
        };

        if (financial && financial.summary) {
          // Use financial service data
          calculatedFinancialMetrics = {
            ...calculatedFinancialMetrics,
            totalRevenue: financial.summary.totalRevenue || 0,
            totalExpenses: financial.summary.totalExpenses || 0,
            netProfit: financial.summary.netProfit || 0,
            profitMargin: financial.summary.profitMargin || 0,
            cashFlow: financial.summary.cashFlow || 0,
            inventoryValue: financial.summary.inventoryValue || 0,
          };
        } else {
          // Calculate from real data with better validation
          const totalRevenue = validSales.reduce((sum, order) => {
            const amount =
              parseFloat(order.totalAmount || order.total || 0) || 0;
            return sum + amount;
          }, 0);

          const totalExpenses = validPurchase.reduce((sum, order) => {
            const amount =
              parseFloat(order.totalAmount || order.total || 0) || 0;
            return sum + amount;
          }, 0);

          const netProfit = totalRevenue - totalExpenses;
          const profitMargin =
            totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

          const inventoryValue = validInventory.reduce((sum, item) => {
            const unitCost = parseFloat(item.unitCost || 0) || 0;
            const quantity = parseFloat(item.quantity || 0) || 0;
            const value = unitCost * quantity;
            return sum + value;
          }, 0);

          calculatedFinancialMetrics = {
            ...calculatedFinancialMetrics,
            totalRevenue,
            totalExpenses,
            netProfit,
            profitMargin,
            cashFlow: netProfit,
            inventoryValue,
          };
        }

        setFinancialMetrics(calculatedFinancialMetrics);
        console.log(
          "ReportsModule: Financial metrics calculated:",
          calculatedFinancialMetrics
        );

        setProgress(80);

        // Process all data with improved error handling
        try {
          console.log("ReportsModule: Processing sales data...");
          processSalesDataWithData(validSales);

          console.log("ReportsModule: Processing purchase data...");
          processPurchaseDataWithData(validPurchase);

          // Process inventory and movements data
          if (validProducts.length > 0) {
            console.log("ReportsModule: Processing inventory data...");
            processInventoryDataWithData(
              validInventory,
              validProducts,
              validWarehouses
            );

            console.log("ReportsModule: Processing stock movements data...");
            processStockMovementsDataWithData(
              validMovement,
              validProducts,
              validInventory
            );
          } else {
            console.log(
              "ReportsModule: No products data, using raw inventory/movement data"
            );
            // Use raw data without processing if no products available
            setInventory(validInventory);
            setStockMovements(validMovement);
          }
        } catch (processingError) {
          console.error(
            "ReportsModule: Error processing data:",
            processingError
          );
          // Set raw data as fallback
          setInventory(validInventory);
          setStockMovements(validMovement);
        }

        setProgress(100);
        setLastUpdated(new Date());
        console.log("ReportsModule: Data loading completed successfully");
      });
    } catch (error) {
      console.error("ReportsModule: Error loading reports data:", error);

      // Set fallback data to prevent empty state
      setSalesOrders([]);
      setPurchaseOrders([]);
      setInventory([]);
      setStockMovements([]);
      setProducts([]);
      setWarehouses([]);

      // Set default financial metrics
      setFinancialMetrics({
        currentRatio: 0,
        quickRatio: 0,
        debtToEquityRatio: 0,
        returnOnAssets: 0,
        returnOnEquity: 0,
        inventoryTurnover: 0,
        daysSalesOutstanding: 0,
        daysPayableOutstanding: 0,
        totalRevenue: 0,
        totalExpenses: 0,
        netProfit: 0,
        profitMargin: 0,
        cashFlow: 0,
        inventoryValue: 0,
      });

      // Set empty chart data
      setChartData([]);
      setFinancialData([]);
      setSalesData([]);
      setPurchaseData([]);

      const errorMessage =
        error instanceof Error ? error.message : "Unknown error occurred";
      setError(`Failed to load reports data: ${errorMessage}`);
      toast({
        title: "Data Loading Error",
        description: `Failed to load reports data: ${errorMessage}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  // Apply filters when date or entity changes
  useEffect(() => {
    if (salesOrders.length > 0 || purchaseOrders.length > 0) {
      applyFilters();
    }
  }, [
    date,
    entity,
    inventoryFilter,
    movementFilter,
    salesOrders,
    purchaseOrders,
    inventory,
    stockMovements,
    applyFilters,
  ]);

  // Generate sample data for demonstration purposes
  const generateSampleData = () => {
    // Sample data for Monthly Sales & Purchase
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const sampleSalesData = months.map((month) => ({
      month,
      total: Math.floor(Math.random() * 50000000) + 10000000, // Random between 10M and 60M
      orders: Math.floor(Math.random() * 30) + 5, // Random between 5 and 35
      growth: Math.random() * 20 - 5, // Random between -5% and 15%
    }));

    const samplePurchaseData = months.map((month, index) => ({
      month,
      total: Math.floor(Math.random() * 40000000) + 5000000, // Random between 5M and 45M
      pr: Math.floor(Math.random() * 20) + 3, // Random between 3 and 23
      growth: Math.random() * 18 - 8, // Random between -8% and 10%
    }));

    // Financial Performance sample data
    const sampleFinancialMetrics = {
      totalRevenue: 350000000,
      totalExpenses: 240000000,
      netProfit: 110000000,
      profitMargin: 31.42,
      cashFlow: 110000000,
      inventoryValue: 80000000,
      salesCount: 245,
      purchaseCount: 178,
      arCount: 35,
      apCount: 28,
      daysSalesOutstanding: 23.5,
      currentRatio: 2.1,
      quickRatio: 1.4,
      debtToEquityRatio: 0.85,
      returnOnAssets: 12.5,
      returnOnEquity: 18.3,
      inventoryTurnover: 4.2,
      daysPayableOutstanding: 27.8,
    };

    // Set the sample data
    setSalesData(sampleSalesData);
    setPurchaseData(samplePurchaseData);
    setFinancialMetrics(sampleFinancialMetrics);

    console.log("ReportsModule: Generated sample data for demonstration");
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
    // If no data is loaded or available, generate sample data
    setTimeout(() => {
      if (salesData.length === 0 && processedFinancialData.length === 0) {
        generateSampleData();
      }
    }, 2000); // Wait 2 seconds to see if real data loads first
  }, []);

  // Helper: Rekap per bulan
  function groupByMonth(
    arr: any[] | null | undefined,
    dateKey: string,
    sumKeys: string[] = []
  ) {
    const result: { [key: string]: any } = {};

    // If arr is null, undefined, or not an array, return empty array
    if (!Array.isArray(arr)) {
      return [];
    }

    arr.forEach((item) => {
      if (!item || typeof item !== "object") return;

      const d = new Date(item[dateKey]);
      if (isNaN(d.getTime())) return; // Skip invalid dates

      const month = d.toLocaleString("default", { month: "short" });
      if (!result[month]) {
        result[month] = {
          month,
          ...Object.fromEntries(sumKeys.map((k) => [k, 0])),
        };
      }

      sumKeys.forEach((k) => {
        result[month][k] += Number(item[k]) || 0;
      });

      if (item.items && Array.isArray(item.items)) {
        if (sumKeys.includes("orders")) {
          result[month]["orders"] = (result[month]["orders"] || 0) + 1;
        }
        if (sumKeys.includes("pr")) {
          result[month]["pr"] = (result[month]["pr"] || 0) + 1;
        }
      }
    });

    return Object.values(result);
  }

  // Process sales data with provided data
  const processSalesDataWithData = (salesData: any[]) => {
    if (!salesData || salesData.length === 0) {
      console.log("ReportsModule: No sales data to process");
      setSalesData([]);
      return;
    }

    // Process sales data with better date handling
    const monthlyData = groupByMonth(salesData, "orderDate", [
      "totalAmount",
      "total",
    ]);
    const processedData: SalesDataItem[] = monthlyData.map((item: any) => ({
      month: item.month,
      total: item.totalAmount || item.total || 0,
      orders: item.count || 0,
      growth: 0, // Calculate growth if needed
    }));

    // Sort by month
    processedData.sort((a, b) => {
      const monthA = new Date(a.month + " 1, 2024");
      const monthB = new Date(b.month + " 1, 2024");
      return monthA.getTime() - monthB.getTime();
    });

    console.log("ReportsModule: Processed sales data:", processedData);
    setSalesData(processedData);
  };

  // Process purchase data with provided data
  const processPurchaseDataWithData = (purchaseData: any[]) => {
    if (!purchaseData || purchaseData.length === 0) {
      console.log("ReportsModule: No purchase data to process");
      setPurchaseData([]);
      return;
    }

    // Process purchase data with better date handling
    const monthlyData = groupByMonth(purchaseData, "orderDate", [
      "totalAmount",
      "total",
    ]);
    const processedData: PurchaseDataItem[] = monthlyData.map((item: any) => ({
      month: item.month,
      total: item.totalAmount || item.total || 0,
      pr: item.count || 0,
      growth: 0, // Calculate growth if needed
    }));

    // Sort by month
    processedData.sort((a, b) => {
      const monthA = new Date(a.month + " 1, 2024");
      const monthB = new Date(b.month + " 1, 2024");
      return monthA.getTime() - monthB.getTime();
    });

    console.log("ReportsModule: Processed purchase data:", processedData);
    setPurchaseData(processedData);
  };

  // Process inventory data with provided data
  const processInventoryDataWithData = (
    inventoryData: any[],
    productsData: any[],
    warehousesData?: any[]
  ) => {
    if (!inventoryData || inventoryData.length === 0) {
      console.log("ReportsModule: No inventory data to process");
      setInventory([]);
      return;
    }

    console.log("ReportsModule: Processing inventory data:", {
      totalItems: inventoryData.length,
      availableProducts: productsData?.length || 0,
      availableWarehouses: warehousesData?.length || 0,
      userRole: user?.role,
      userEntityType: user?.entityType,
    });

    // Filter inventory data based on entity isolation with improved logic
    let filteredInventoryData = inventoryData;

    if (user?.role !== "superadmin") {
      console.log("ReportsModule: Applying entity isolation filter for user:", {
        role: user?.role,
        entityType: user?.entityType,
        entityId: user?.entityId,
      });

      if (user?.entityType === "koperasi" && user?.entityId) {
        // Koperasi can see inventory from their own entity and related dapurs
        filteredInventoryData = inventoryData.filter((item: any) => {
          const itemEntityId =
            item.entityId || item.koperasiId || item.entity?.id;
          const matches = itemEntityId === user.entityId;
          return matches;
        });
      } else if (user?.entityType === "dapur" && user?.entityId) {
        // Dapur can only see their own inventory
        filteredInventoryData = inventoryData.filter((item: any) => {
          const itemEntityId = item.entityId || item.dapurId || item.entity?.id;
          const matches = itemEntityId === user.entityId;
          return matches;
        });
      } else if (user?.entityType === "supplier" && user?.entityId) {
        // Supplier can only see inventory related to their products
        filteredInventoryData = inventoryData.filter((item: any) => {
          const product = productsData.find((p: any) => {
            const pId = p.id || p._id;
            return pId === item.productId;
          });

          if (!product) return false;

          const isRelated =
            product.supplierIds?.includes(user.entityId) ||
            product.supplierId === user.entityId ||
            product.entityId === user.entityId;
          return isRelated;
        });
      }
    }

    console.log("ReportsModule: Entity isolation applied:", {
      original: inventoryData.length,
      filtered: filteredInventoryData.length,
      userEntity: user?.entityType,
      userEntityId: user?.entityId,
    });

    const processedInventory = filteredInventoryData.map((item: any) => {
      try {
        // Get product information with better error handling
        const product = productsData.find((p: any) => {
          const pId = p.id || p._id;
          return pId === item.productId;
        });

        // Get warehouse information
        const warehouseName = getWarehouseNameById(
          item.warehouseId,
          warehousesData
        );

        // Calculate unit cost and total value with validation
        const unitCost =
          parseFloat(product?.unitPrice || product?.price || 0) || 0;
        const quantity = parseFloat(item.quantity || 0) || 0;
        const totalValue = unitCost * quantity;

        return {
          ...item,
          displayName:
            product?.name || `Product ${item.productId || "Unknown"}`,
          displayWarehouseName:
            warehouseName || item.warehouseName || "Unknown Warehouse",
          unitCost: unitCost,
          totalValue: totalValue,
          product: product,
        };
      } catch (itemError) {
        console.error(
          "ReportsModule: Error processing inventory item:",
          itemError,
          item
        );
        // Return item with fallback values
        return {
          ...item,
          displayName: `Product ${item.productId || "Unknown"}`,
          displayWarehouseName: "Unknown Warehouse",
          unitCost: 0,
          totalValue: 0,
        };
      }
    });

    console.log("ReportsModule: Inventory processing completed:", {
      processedItems: processedInventory.length,
      sampleItem: processedInventory[0],
    });
    setInventory(processedInventory);
  };

  // Process stock movements data with provided data
  const processStockMovementsDataWithData = (
    movementsData: any[],
    productsData: any[],
    inventoryData?: any[]
  ) => {
    if (!movementsData || movementsData.length === 0) {
      console.log("ReportsModule: No stock movements data to process");
      setStockMovements([]);
      return;
    }

    console.log("ReportsModule: Processing stock movements:", {
      totalItems: movementsData.length,
      availableProducts: productsData?.length || 0,
      availableInventory: inventoryData?.length || 0,
      availableWarehouses: warehouses?.length || 0,
      userRole: user?.role,
      userEntityType: user?.entityType,
    });

    // Filter stock movements data based on entity isolation with improved logic
    let filteredMovementsData = movementsData;

    if (user?.role !== "superadmin") {
      console.log(
        "ReportsModule: Applying entity isolation filter for movements"
      );

      if (user?.entityType === "koperasi" && user?.entityId) {
        // Koperasi can see movements from their own entity and related dapurs
        filteredMovementsData = movementsData.filter((item: any) => {
          const itemEntityId =
            item.entityId || item.koperasiId || item.entity?.id;
          const matches = itemEntityId === user.entityId;
          return matches;
        });
      } else if (user?.entityType === "dapur" && user?.entityId) {
        // Dapur can only see their own movements
        filteredMovementsData = movementsData.filter((item: any) => {
          const itemEntityId = item.entityId || item.dapurId || item.entity?.id;
          const matches = itemEntityId === user.entityId;
          return matches;
        });
      } else if (user?.entityType === "supplier" && user?.entityId) {
        // Supplier can only see movements related to their products
        filteredMovementsData = movementsData.filter((item: any) => {
          const productId =
            item.productId ||
            item.product_id ||
            item.product?.id ||
            item.product?._id;
          const product = productsData.find((p: any) => {
            const pId = p.id || p._id;
            return pId === productId;
          });

          if (!product) return false;

          const isRelated =
            product.supplierIds?.includes(user.entityId) ||
            product.supplierId === user.entityId ||
            product.entityId === user.entityId;
          return isRelated;
        });
      }
    }

    console.log("ReportsModule: Entity isolation applied to movements:", {
      original: movementsData.length,
      filtered: filteredMovementsData.length,
      userEntity: user?.entityType,
      userEntityId: user?.entityId,
    });

    const processedMovements = filteredMovementsData.map((item: any) => {
      try {
        // Try different possible product ID fields
        const productId =
          item.productId ||
          item.product_id ||
          item.product?.id ||
          item.product?._id;

        // Get warehouse ID from the movement data
        const warehouseId =
          item.warehouseId ||
          item.warehouse_id ||
          item.warehouse?.id ||
          item.warehouse?._id;

        const productName = getProductNameById(productId, productsData);
        const warehouseName = getWarehouseNameById(warehouseId, warehouses);
        const referenceName = getReferenceName(
          item.referenceType,
          item.referenceId,
          inventoryData,
          productsData
        );

        return {
          ...item,
          displayProductName:
            productName || `Product ${productId || "Unknown"}`,
          displayWarehouseName:
            warehouseName || item.warehouseName || "Unknown Warehouse",
          displayReferenceName:
            referenceName ||
            item.reference ||
            item.referenceNumber ||
            `Ref: ${item.referenceId?.slice(-8) || "Unknown"}`,
        };
      } catch (itemError) {
        console.error(
          "ReportsModule: Error processing movement item:",
          itemError,
          item
        );
        // Return item with fallback values
        return {
          ...item,
          displayProductName: "Unknown Product",
          displayWarehouseName: "Unknown Warehouse",
          displayReferenceName: "Unknown Reference",
        };
      }
    });

    console.log("ReportsModule: Stock movements processing completed:", {
      processedItems: processedMovements.length,
      sampleItem: processedMovements[0],
    });
    setStockMovements(processedMovements);
  };

  // Helper function to get reference name by type and ID
  const getReferenceName = (
    referenceType: string,
    referenceId: string,
    inventoryData?: any[],
    productsData?: any[]
  ) => {
    if (!referenceType || !referenceId) return null;

    try {
      switch (referenceType.toUpperCase()) {
        case "PO":
          // Look for purchase order
          const po = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (po) {
            return `PO: ${po.poNumber || po.number || "Unknown"}`;
          }
          break;

        case "SO":
          // Look for sales order
          const so = salesOrders.find(
            (s: any) => s._id === referenceId || s.id === referenceId
          );
          if (so) {
            return `SO: ${so.soNumber || so.number || "Unknown"}`;
          }
          break;

        case "GRN":
          // Look for goods receipt note
          const grn = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (grn) {
            return `GRN: ${grn.grnNumber || grn.number || "Unknown"}`;
          }
          break;

        case "PRODUCTION":
          // Look for production order
          const production = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (production) {
            return `Production: ${production.poNumber || production.number || "Unknown"}`;
          }
          break;

        case "TRANSFER":
          // Look for stock transfer
          const transfer = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (transfer) {
            return `Transfer: ${transfer.transferNumber || transfer.number || "Unknown"}`;
          }
          break;

        case "ADJUSTMENT":
          // For adjustment, referenceId is inventoryId - try to find inventory item
          const inventoryToUse = inventoryData || inventory;
          const inventoryItem = inventoryToUse.find(
            (inv: any) => inv._id === referenceId || inv.id === referenceId
          );
          if (inventoryItem) {
            // Get product name for this inventory item using processed data
            const productName = getProductNameById(
              inventoryItem.productId,
              productsData
            );
            const warehouseName = getWarehouseNameById(
              inventoryItem.warehouseId,
              warehouses
            );
            return `Stock Adjustment: ${productName || "Unknown Product"} - ${warehouseName || "Unknown Warehouse"}`;
          } else {
            return `Stock Adjustment: ${referenceId.slice(-8)}`;
          }

        default:
          return `${referenceType}: ${referenceId.slice(-8)}`; // Show last 8 chars of ID
      }

      // If not found in any case, return null
      return null;
    } catch (error) {
      console.error("ReportsModule: Error getting reference name:", error);
      return null;
    }
  };

  // Updated helper function to accept products data
  const getProductNameById = (productId: string, productsData?: any[]) => {
    const productsToUse = productsData || products;
    if (!productsToUse || !Array.isArray(productsToUse)) {
      return null;
    }

    if (!productId) {
      return null;
    }

    const product = productsToUse.find((p: any) => {
      const pId = p.id || p._id;
      return pId === productId;
    });

    return product?.name || null;
  };

  // Updated getProductName function
  const getProductName = (item: any) => {
    if (!item) return "Unknown Product";

    // If item already has displayName, use it
    if (item.displayName) {
      return item.displayName;
    }

    // If item has productName, use it
    if (item.productName) {
      return item.productName;
    }

    // Try to get product name by ID
    const productName = getProductNameById(item.productId);
    if (productName) {
      return productName;
    }

    // Fallback
    return item.productId ? `Product ${item.productId}` : "Unknown Product";
  };

  // Helper to get warehouse name by ID
  const getWarehouseNameById = (
    warehouseId: string,
    warehousesData?: any[]
  ) => {
    const warehousesToUse = warehousesData || warehouses;
    if (!warehousesToUse || !Array.isArray(warehousesToUse)) {
      return null;
    }

    if (!warehouseId) {
      return null;
    }

    const warehouse = warehousesToUse.find((w: any) => {
      const wId = w.id || w._id;
      return wId === warehouseId;
    });

    return warehouse?.name || null;
  };

  // Safe date string formatter
  const safeDateString = (date: any) => {
    try {
      if (!date) return "-";
      const d = new Date(date);
      return d.toLocaleDateString("id-ID");
    } catch {
      return "-";
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Sales rekap - use processed data instead of groupByMonth
  // const salesData: SalesDataItem[] = groupByMonth(salesOrders || [], "orderDate", [
  //   "total",
  //   "orders",
  // ]);
  // Purchase rekap - use processed data instead of groupByMonth
  // const purchaseData: PurchaseDataItem[] = groupByMonth(
  //   purchaseOrders || [],
  //   "orderDate",
  //   ["total", "pr"]
  // );

  // Financial performance data with better data validation
  const processedFinancialData = financialMetrics
    ? [
        {
          name: "Revenue",
          value: Math.max(0, financialMetrics?.totalRevenue || 0),
          color: "#3b82f6",
        },
        {
          name: "Expenses",
          value: Math.max(0, financialMetrics?.totalExpenses || 0),
          color: "#ef4444",
        },
        {
          name: "Profit",
          value: Math.max(0, financialMetrics?.netProfit || 0),
          color: "#10b981",
        },
      ].filter((item) => item.value > 0)
    : []; // Only show non-zero values and ensure array exists

  // Enhanced chart data with better formatting
  const processedChartData =
    salesData.length > 0
      ? salesData.map((s, i) => ({
          month: s.month,
          sales: Math.max(0, s.total),
          purchase: Math.max(
            0,
            (purchaseData[i] && purchaseData[i].total) || 0
          ),
          orders: Math.max(0, s.orders),
          pr: Math.max(0, (purchaseData[i] && purchaseData[i].pr) || 0),
        }))
      : [];

  // Top performing products with better data processing
  const topProducts = products
    .filter((product: any) => (product.salesCount || 0) > 0)
    .sort((a: any, b: any) => (b.salesCount || 0) - (a.salesCount || 0))
    .slice(0, 5)
    .map((product: any) => ({
      name: product.name || "Unknown Product",
      sales: product.salesCount || 0,
      revenue: (product.salesCount || 0) * (product.price || 0),
    }));

  // Export functions
  const exportToExcel = async () => {
    try {
      setExporting(true);

      console.log("ReportsModule: Starting Excel export with data:", {
        salesOrders: salesOrders?.length || 0,
        purchaseOrders: purchaseOrders?.length || 0,
        purchaseRequests: purchaseRequests?.length || 0,
        inventory: inventory?.length || 0,
        stockMovements: stockMovements?.length || 0,
        salesData: salesData?.length || 0,
        purchaseData: purchaseData?.length || 0,
      });

      // Create workbook with multiple sheets
      const workbook = XLSX.utils.book_new();

      // Sales Report Sheet - Use raw sales orders data
      const salesReportData =
        salesOrders?.map((order) => ({
          "Order Number": order.soNumber || order.number || "N/A",
          Customer: order.customerName || order.entityName || "N/A",
          "Order Date": order.orderDate
            ? new Date(order.orderDate).toLocaleDateString()
            : "N/A",
          "Delivery Date": order.deliveryDate
            ? new Date(order.deliveryDate).toLocaleDateString()
            : "N/A",
          Status: order.status || "N/A",
          "Total Amount": order.totalAmount || order.total || 0,
          "Items Count": order.items?.length || 0,
          "Created By": order.createdBy || "N/A",
          "Entity Type": order.entityType || "N/A",
          "Entity Name": order.entityName || "N/A",
        })) || [];

      const salesSheet = XLSX.utils.json_to_sheet(salesReportData);
      XLSX.utils.book_append_sheet(workbook, salesSheet, "Sales Orders");

      // Purchase Orders Report Sheet
      const purchaseOrdersData =
        purchaseOrders?.map((order) => ({
          "PO Number": order.poNumber || order.number || "N/A",
          Supplier: order.supplierName || "N/A",
          "Order Date": order.orderDate
            ? new Date(order.orderDate).toLocaleDateString()
            : "N/A",
          "Expected Date": order.expectedDate
            ? new Date(order.expectedDate).toLocaleDateString()
            : "N/A",
          Status: order.status || "N/A",
          "Total Amount": order.totalAmount || order.total || 0,
          "Items Count": order.items?.length || 0,
          "Created By": order.createdBy || "N/A",
          "Entity Type": order.entityType || "N/A",
          "Entity Name": order.entityName || "N/A",
        })) || [];

      const purchaseOrdersSheet = XLSX.utils.json_to_sheet(purchaseOrdersData);
      XLSX.utils.book_append_sheet(
        workbook,
        purchaseOrdersSheet,
        "Purchase Orders"
      );

      // Purchase Requests Report Sheet
      const purchaseRequestsData =
        purchaseRequests?.map((request) => ({
          "PR Number": request.prNumber || request.number || "N/A",
          Dapur: request.dapurName || request.entityName || "N/A",
          "Request Date": request.requestDate
            ? new Date(request.requestDate).toLocaleDateString()
            : "N/A",
          "Required Date": request.requiredDate
            ? new Date(request.requiredDate).toLocaleDateString()
            : "N/A",
          Status: request.status || "N/A",
          Priority: request.priority || "Normal",
          "Items Count": request.items?.length || 0,
          "Requested By": request.requestedBy || "N/A",
          "Entity Type": request.entityType || "N/A",
          "Entity Name": request.entityName || "N/A",
        })) || [];

      const purchaseRequestsSheet =
        XLSX.utils.json_to_sheet(purchaseRequestsData);
      XLSX.utils.book_append_sheet(
        workbook,
        purchaseRequestsSheet,
        "Purchase Requests"
      );

      // Inventory Report Sheet
      const inventoryReportData =
        inventory?.map((item) => ({
          "Product Name":
            item.displayName ||
            item.name ||
            item.productName ||
            "Unknown Product",
          Quantity: item.quantity || 0,
          Unit: item.unit || "-",
          "Unit Cost": item.averageCost || item.unitCost || 0,
          "Total Value":
            (item.quantity || 0) * (item.averageCost || item.unitCost || 0),
          Status: (item.quantity || 0) > 0 ? "In Stock" : "Out of Stock",
          Warehouse: item.displayWarehouseName || item.warehouseName || "N/A",
          "Entity Type": item.entityType || "N/A",
          "Entity Name": item.entityName || "N/A",
        })) || [];

      const inventorySheet = XLSX.utils.json_to_sheet(inventoryReportData);
      XLSX.utils.book_append_sheet(
        workbook,
        inventorySheet,
        "Inventory Report"
      );

      // Stock Movements Report Sheet
      const stockMovementsData =
        stockMovements?.map((movement) => ({
          "Movement Type": movement.type || movement.movementType || "N/A",
          Product: movement.displayProductName || movement.productName || "N/A",
          Warehouse:
            movement.displayWarehouseName || movement.warehouseName || "N/A",
          Quantity: movement.quantity || 0,
          "Reference Type": movement.referenceType || "N/A",
          "Reference Number": movement.referenceNumber || "N/A",
          Date: movement.createdAt
            ? new Date(movement.createdAt).toLocaleDateString()
            : "N/A",
          "Entity Type": movement.entityType || "N/A",
          "Entity Name": movement.entityName || "N/A",
        })) || [];

      const stockMovementsSheet = XLSX.utils.json_to_sheet(stockMovementsData);
      XLSX.utils.book_append_sheet(
        workbook,
        stockMovementsSheet,
        "Stock Movements"
      );

      // Financial Summary Sheet
      if (financialMetrics) {
        const financialSheet = XLSX.utils.json_to_sheet([
          {
            "Current Ratio": financialMetrics.currentRatio,
            "Quick Ratio": financialMetrics.quickRatio,
            "Debt to Equity Ratio": financialMetrics.debtToEquityRatio,
            "Return on Assets (%)": financialMetrics.returnOnAssets,
            "Return on Equity (%)": financialMetrics.returnOnEquity,
            "Inventory Turnover": financialMetrics.inventoryTurnover,
            "Days Sales Outstanding": financialMetrics.daysSalesOutstanding,
            "Days Payable Outstanding": financialMetrics.daysPayableOutstanding,
            "Total Revenue": financialMetrics.totalRevenue || 0,
            "Total Expenses": financialMetrics.totalExpenses || 0,
            "Net Profit": financialMetrics.netProfit || 0,
            "Profit Margin (%)": financialMetrics.profitMargin || 0,
            "Cash Flow": financialMetrics.cashFlow || 0,
            "Inventory Value": financialMetrics.inventoryValue || 0,
          },
        ]);
        XLSX.utils.book_append_sheet(
          workbook,
          financialSheet,
          "Financial Metrics"
        );
      }

      // Summary Sheet
      const summaryData = [
        {
          Metric: "Total Sales Orders",
          Value: salesOrders?.length || 0,
        },
        {
          Metric: "Total Purchase Orders",
          Value: purchaseOrders?.length || 0,
        },
        {
          Metric: "Total Purchase Requests",
          Value: purchaseRequests?.length || 0,
        },
        {
          Metric: "Total Inventory Items",
          Value: inventory?.length || 0,
        },
        {
          Metric: "Total Stock Movements",
          Value: stockMovements?.length || 0,
        },
        {
          Metric: "Export Date",
          Value: new Date().toLocaleString(),
        },
      ];

      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Summary");

      // Save file
      const fileName = `reports_analytics_${new Date().toISOString().split("T")[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

      toast({
        title: "Success",
        description: `Reports exported to Excel successfully with ${workbook.SheetNames.length} sheets`,
      });
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      toast({
        title: "Error",
        description: "Failed to export to Excel",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    try {
      setExporting(true);

      console.log("ReportsModule: Starting PDF export with data:", {
        salesOrders: salesOrders?.length || 0,
        purchaseOrders: purchaseOrders?.length || 0,
        purchaseRequests: purchaseRequests?.length || 0,
        inventory: inventory?.length || 0,
        stockMovements: stockMovements?.length || 0,
      });

      const doc = new jsPDF();
      let yPos = 20;

      // Title
      doc.setFontSize(20);
      doc.text("Reports & Analytics", 20, yPos);
      yPos += 20;

      // Summary Section
      doc.setFontSize(16);
      doc.text("Summary", 20, yPos);
      yPos += 10;

      const summaryData = [
        ["Total Sales Orders", (salesOrders?.length || 0).toString()],
        ["Total Purchase Orders", (purchaseOrders?.length || 0).toString()],
        ["Total Purchase Requests", (purchaseRequests?.length || 0).toString()],
        ["Total Inventory Items", (inventory?.length || 0).toString()],
        ["Total Stock Movements", (stockMovements?.length || 0).toString()],
        ["Export Date", new Date().toLocaleDateString()],
      ];

      autoTable(doc, {
        startY: yPos,
        head: [["Metric", "Value"]],
        body: summaryData,
        theme: "grid",
      });
      yPos = (doc as any).lastAutoTable.finalY + 15;

      // Sales Orders Report
      doc.setFontSize(16);
      doc.text("Sales Orders", 20, yPos);
      yPos += 10;

      if (salesOrders && salesOrders.length > 0) {
        const salesTableData = salesOrders
          .slice(0, 10)
          .map((order) => [
            order.soNumber || order.number || "N/A",
            order.customerName || order.entityName || "N/A",
            order.orderDate
              ? new Date(order.orderDate).toLocaleDateString()
              : "N/A",
            order.status || "N/A",
            formatCurrency(order.totalAmount || order.total || 0),
          ]);

        autoTable(doc, {
          startY: yPos,
          head: [["Order #", "Customer", "Date", "Status", "Amount"]],
          body: salesTableData,
          theme: "grid",
        });
        yPos = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(12);
        doc.text("No sales orders available", 20, yPos);
        yPos += 15;
      }

      // Purchase Orders Report
      doc.setFontSize(16);
      doc.text("Purchase Orders", 20, yPos);
      yPos += 10;

      if (purchaseOrders && purchaseOrders.length > 0) {
        const purchaseTableData = purchaseOrders
          .slice(0, 10)
          .map((order) => [
            order.poNumber || order.number || "N/A",
            order.supplierName || "N/A",
            order.orderDate
              ? new Date(order.orderDate).toLocaleDateString()
              : "N/A",
            order.status || "N/A",
            formatCurrency(order.totalAmount || order.total || 0),
          ]);

        autoTable(doc, {
          startY: yPos,
          head: [["PO #", "Supplier", "Date", "Status", "Amount"]],
          body: purchaseTableData,
          theme: "grid",
        });
        yPos = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(12);
        doc.text("No purchase orders available", 20, yPos);
        yPos += 15;
      }

      // Purchase Requests Report
      doc.setFontSize(16);
      doc.text("Purchase Requests", 20, yPos);
      yPos += 10;

      if (purchaseRequests && purchaseRequests.length > 0) {
        const prTableData = purchaseRequests
          .slice(0, 10)
          .map((request) => [
            request.prNumber || request.number || "N/A",
            request.dapurName || request.entityName || "N/A",
            request.requestDate
              ? new Date(request.requestDate).toLocaleDateString()
              : "N/A",
            request.status || "N/A",
            request.priority || "Normal",
          ]);

        autoTable(doc, {
          startY: yPos,
          head: [["PR #", "Dapur", "Date", "Status", "Priority"]],
          body: prTableData,
          theme: "grid",
        });
        yPos = (doc as any).lastAutoTable.finalY + 15;
      } else {
        doc.setFontSize(12);
        doc.text("No purchase requests available", 20, yPos);
        yPos += 15;
      }

      // Financial Metrics
      if (financialMetrics) {
        doc.setFontSize(16);
        doc.text("Financial Metrics", 20, yPos);
        yPos += 10;

        const metricsData = [
          ["Current Ratio", financialMetrics.currentRatio.toFixed(2)],
          ["Quick Ratio", financialMetrics.quickRatio.toFixed(2)],
          [
            "Debt to Equity Ratio",
            financialMetrics.debtToEquityRatio.toFixed(2),
          ],
          ["Return on Assets (%)", financialMetrics.returnOnAssets.toFixed(2)],
          ["Return on Equity (%)", financialMetrics.returnOnEquity.toFixed(2)],
          ["Total Revenue", formatCurrency(financialMetrics.totalRevenue || 0)],
          [
            "Total Expenses",
            formatCurrency(financialMetrics.totalExpenses || 0),
          ],
          ["Net Profit", formatCurrency(financialMetrics.netProfit || 0)],
          [
            "Profit Margin (%)",
            (financialMetrics.profitMargin || 0).toFixed(2),
          ],
        ];

        autoTable(doc, {
          startY: yPos,
          head: [["Metric", "Value"]],
          body: metricsData,
          theme: "grid",
        });
      }

      // Save file
      const fileName = `reports_analytics_${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(fileName);

      toast({
        title: "Success",
        description: "Reports exported to PDF successfully",
      });
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      toast({
        title: "Error",
        description: "Failed to export to PDF",
        variant: "destructive",
      });
    } finally {
      setExporting(false);
    }
  };

  function handlePrint() {
    window.print();
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  if (error) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <BarChart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading reports data
          </h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={loadData} disabled={loading}>
            {loading ? "Loading..." : "Try Again"}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart className="h-5 w-5" />
                Reports & Analytics
              </CardTitle>
              {lastUpdated && (
                <p className="text-sm text-muted-foreground mt-1">
                  Last updated: {lastUpdated.toLocaleString("id-ID")}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={exportToExcel}
                disabled={exporting}
                size="sm"
              >
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button
                variant="outline"
                title="Refresh Data"
                onClick={refreshData}
                disabled={loading || refreshing}
                size="sm"
              >
                <RefreshCw
                  className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                />
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="financial">Financial</TabsTrigger>
              <TabsTrigger value="sales">Sales Report</TabsTrigger>
              <TabsTrigger value="purchase">Purchase Report</TabsTrigger>
              <TabsTrigger value="inventory">Inventory Report</TabsTrigger>
              <TabsTrigger value="movement">Product Movement</TabsTrigger>
            </TabsList>

            {/* Filter */}
            <div className="flex gap-2 mb-4">
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-40"
                placeholder="Filter by date"
              />
              <Select value={entity} onValueChange={setEntity}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select Entity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Entities</SelectItem>
                  <SelectItem value="koperasi">Koperasi</SelectItem>
                  <SelectItem value="dapur">Dapur</SelectItem>
                  <SelectItem value="supplier">Supplier</SelectItem>
                  <SelectItem value="sekolah">Sekolah</SelectItem>
                </SelectContent>
              </Select>
              {isFilterActive && (
                <Button
                  variant="outline"
                  onClick={resetFilters}
                  className="text-red-600 hover:text-red-700"
                >
                  Reset Filters
                </Button>
              )}
              <Button variant="outline" title="Print" onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" />
                Print
              </Button>
              <Button
                variant="outline"
                title="Export PDF"
                onClick={exportToPDF}
              >
                <Download className="mr-2 h-4 w-4" />
                PDF
              </Button>
              <Button
                variant="outline"
                title="Export Excel"
                onClick={exportToExcel}
              >
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button
                variant="outline"
                title="Refresh Data"
                onClick={refreshData}
                disabled={loading || refreshing}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                {refreshing ? "Refreshing..." : "Refresh"}
              </Button>
            </div>

            <TabsContent value="summary">
              <div className="mb-4">
                Ringkasan performa operasional dan keuangan:
              </div>

              {/* Operational Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Sales</div>
                    <div className="text-xl font-bold">
                      {formatCurrency(
                        filteredSalesOrders.reduce(
                          (a, b) => a + (b.total || 0),
                          0
                        )
                      )}
                    </div>
                    {isFilterActive && (
                      <div className="text-xs text-gray-400">
                        Filtered from {salesOrders.length} total orders
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Purchase</div>
                    <div className="text-xl font-bold">
                      {formatCurrency(
                        filteredPurchaseOrders.reduce(
                          (a, b) => a + (b.total || 0),
                          0
                        )
                      )}
                    </div>
                    {isFilterActive && (
                      <div className="text-xs text-gray-400">
                        Filtered from {purchaseOrders.length} total orders
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total Orders</div>
                    <div className="text-xl font-bold">
                      {filteredSalesOrders.length}
                    </div>
                    {isFilterActive && (
                      <div className="text-xs text-gray-400">
                        Filtered from {salesOrders.length} total orders
                      </div>
                    )}
                  </CardContent>
                </Card>
                <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-500">Total PR</div>
                    <div className="text-xl font-bold">
                      {filteredPurchaseOrders.length}
                    </div>
                    {isFilterActive && (
                      <div className="text-xs text-gray-400">
                        Filtered from {purchaseOrders.length} total orders
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Financial Metrics Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card className="bg-white shadow border border-gray-100">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-600 font-medium">
                      Total Revenue
                    </div>
                    <div className="text-xl font-bold text-gray-800">
                      {formatCurrency(financialMetrics?.totalRevenue || 0)}
                    </div>
                    <div className="text-xs text-gray-500">
                      <TrendingUp className="inline w-3 h-3 mr-1" />
                      Current period
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white shadow border border-gray-100">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-600 font-medium">
                      Total Expenses
                    </div>
                    <div className="text-xl font-bold text-gray-800">
                      {formatCurrency(financialMetrics?.totalExpenses || 0)}
                    </div>
                    <div className="text-xs text-gray-500">
                      <TrendingDown className="inline w-3 h-3 mr-1" />
                      Current period
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white shadow border border-gray-100">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-600 font-medium">
                      Net Profit
                    </div>
                    <div className="text-xl font-bold text-gray-800">
                      {formatCurrency(financialMetrics?.netProfit || 0)}
                    </div>
                    <div className="text-xs text-gray-500">
                      <DollarSign className="inline w-3 h-3 mr-1" />
                      {(financialMetrics?.profitMargin || 0).toFixed(1)}% margin
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-white shadow border border-gray-100">
                  <CardContent className="py-4 px-5 flex flex-col gap-2">
                    <div className="text-sm text-gray-600 font-medium">
                      Inventory Value
                    </div>
                    <div className="text-xl font-bold text-gray-800">
                      {formatCurrency(financialMetrics?.inventoryValue || 0)}
                    </div>
                    <div className="text-xs text-gray-500">
                      <Package className="inline w-3 h-3 mr-1" />
                      {inventory?.length || 0} items
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Sales & Purchase Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Sales & Purchase</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {processedChartData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart
                          data={processedChartData}
                          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="month" />
                          <YAxis
                            tickFormatter={(v) =>
                              `Rp${(v / 1000000).toFixed(1)}M`
                            }
                          />
                          <Tooltip
                            formatter={(v: any) => [
                              `Rp${v.toLocaleString()}`,
                              "",
                            ]}
                            labelFormatter={(label) => `Month: ${label}`}
                          />
                          <Legend />
                          <Bar dataKey="sales" fill="#3b82f6" name="Sales" />
                          <Bar
                            dataKey="purchase"
                            fill="#f59e42"
                            name="Purchase"
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        <div className="text-center">
                          <BarChart className="mx-auto h-12 w-12 mb-4" />
                          <p>No data available for chart</p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={generateSampleData}
                          >
                            Generate Demo Data
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Financial Performance Pie Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Financial Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {processedFinancialData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={processedFinancialData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {processedFinancialData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: any) => formatCurrency(value)}
                            labelFormatter={(label) => `${label}`}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                        <div className="text-center">
                          <DollarSign className="mx-auto h-12 w-12 mb-4" />
                          <p>No financial data available</p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            onClick={generateSampleData}
                          >
                            Generate Demo Data
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="financial">
              <div className="mb-4">Analisis keuangan mendalam:</div>

              {financialMetrics ? (
                <div className="space-y-6">
                  {/* Financial Overview */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">
                          Revenue vs Expenses
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Revenue</span>
                            <span className="font-medium">
                              {formatCurrency(
                                financialMetrics.totalRevenue || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Expenses</span>
                            <span className="font-medium">
                              {formatCurrency(
                                financialMetrics.totalExpenses || 0
                              )}
                            </span>
                          </div>
                          <div className="border-t pt-2">
                            <div className="flex justify-between font-bold">
                              <span>Net Profit</span>
                              <span
                                className={
                                  (financialMetrics.netProfit || 0) >= 0
                                    ? "text-green-600"
                                    : "text-red-600"
                                }
                              >
                                {formatCurrency(
                                  financialMetrics.netProfit || 0
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">
                          Working Capital
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span>Inventory</span>
                            <span className="font-medium">
                              {formatCurrency(
                                financialMetrics.inventoryValue || 0
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Cash Flow</span>
                            <span className="font-medium">
                              {formatCurrency(financialMetrics.cashFlow || 0)}
                            </span>
                          </div>
                          <div className="border-t pt-2">
                            <div className="flex justify-between font-bold">
                              <span>Total Assets</span>
                              <span>
                                {formatCurrency(
                                  (financialMetrics.inventoryValue || 0) +
                                    (financialMetrics.cashFlow || 0)
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">
                          Performance Metrics
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Profit Margin</span>
                              <span>
                                {(financialMetrics.profitMargin || 0).toFixed(
                                  1
                                )}
                                %
                              </span>
                            </div>
                            <Progress
                              value={Math.min(
                                financialMetrics.profitMargin || 0,
                                100
                              )}
                              className="h-2"
                            />
                          </div>
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Cash Flow</span>
                              <span>
                                {formatCurrency(financialMetrics.cashFlow || 0)}
                              </span>
                            </div>
                            <div
                              className={`h-2 rounded-full ${(financialMetrics.cashFlow || 0) >= 0 ? "bg-green-200" : "bg-red-200"}`}
                            >
                              <div
                                className={`h-2 rounded-full ${(financialMetrics.cashFlow || 0) >= 0 ? "bg-green-500" : "bg-red-500"}`}
                                style={{
                                  width: `${Math.min(Math.abs(((financialMetrics.cashFlow || 0) / (financialMetrics.totalRevenue || 1)) * 100), 100)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Financial Trends */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Financial Trends</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {processedChartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                          <LineChart
                            data={processedChartData.map((item) => ({
                              month: item.month,
                              revenue: item.sales,
                              expenses: item.purchase,
                              profit: item.sales - item.purchase,
                            }))}
                            margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis
                              tickFormatter={(v) =>
                                `Rp${(v / 1000000).toFixed(1)}M`
                              }
                            />
                            <Tooltip
                              formatter={(v: any) => [
                                `Rp${v.toLocaleString()}`,
                                "",
                              ]}
                              labelFormatter={(label) => `Month: ${label}`}
                            />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="revenue"
                              stroke="#3b82f6"
                              name="Revenue"
                              strokeWidth={2}
                            />
                            <Line
                              type="monotone"
                              dataKey="expenses"
                              stroke="#ef4444"
                              name="Expenses"
                              strokeWidth={2}
                            />
                            <Line
                              type="monotone"
                              dataKey="profit"
                              stroke="#10b981"
                              name="Profit"
                              strokeWidth={2}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      ) : (
                        <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                          <div className="text-center">
                            <TrendingUp className="mx-auto h-12 w-12 mb-4" />
                            <p>No trend data available</p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="text-center py-8">
                  <DollarSign className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    No financial data available
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Financial metrics will appear here once data is loaded.
                  </p>
                  <Button
                    variant="outline"
                    className="mx-auto"
                    onClick={generateSampleData}
                  >
                    Generate Demo Data
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="sales">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Sales Report</h3>
                  <div className="text-sm text-muted-foreground">
                    {isFilterActive
                      ? `Filtered from ${salesOrders.length} total`
                      : `${filteredSalesOrders.length} orders`}
                  </div>
                </div>

                {salesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={salesData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis
                        yAxisId="left"
                        tickFormatter={(v) => `Rp${(v / 1000000).toFixed(1)}M`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tickFormatter={(v) => `${v}`}
                      />
                      <Tooltip
                        formatter={(value: any, name: string) => [
                          name === "total"
                            ? `Rp${value.toLocaleString()}`
                            : value,
                          name === "total" ? "Total Sales" : "Orders",
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Bar
                        yAxisId="left"
                        dataKey="total"
                        fill="#3b82f6"
                        name="Total Sales"
                      />
                      <Bar
                        yAxisId="right"
                        dataKey="orders"
                        fill="#10b981"
                        name="Orders"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    <div className="text-center">
                      <ShoppingCart className="mx-auto h-12 w-12 mb-4" />
                      <p>No sales data available</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="purchase">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold">Purchase Report</h3>
                  <div className="text-sm text-muted-foreground">
                    {isFilterActive
                      ? `Filtered from ${purchaseOrders.length} total`
                      : `${filteredPurchaseOrders.length} orders`}
                  </div>
                </div>

                {purchaseData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={purchaseData}
                      margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis
                        yAxisId="left"
                        tickFormatter={(v) => `Rp${(v / 1000000).toFixed(1)}M`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        tickFormatter={(v) => `${v}`}
                      />
                      <Tooltip
                        formatter={(value: any, name: string) => [
                          name === "total"
                            ? `Rp${value.toLocaleString()}`
                            : value,
                          name === "total"
                            ? "Total Purchase"
                            : "Purchase Requests",
                        ]}
                        labelFormatter={(label) => `Month: ${label}`}
                      />
                      <Legend />
                      <Bar
                        yAxisId="left"
                        dataKey="total"
                        fill="#f59e0b"
                        name="Total Purchase"
                      />
                      <Bar
                        yAxisId="right"
                        dataKey="pr"
                        fill="#ef4444"
                        name="Purchase Requests"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                    <div className="text-center">
                      <Package className="mx-auto h-12 w-12 mb-4" />
                      <p>No purchase data available</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="inventory">
              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Inventory Report</h3>
                <p className="text-sm text-muted-foreground">
                  Current inventory status and valuation
                </p>
              </div>

              {/* Inventory Filters */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="inventory-warehouse">Warehouse</Label>
                    <Input
                      id="inventory-warehouse"
                      placeholder="Filter by warehouse..."
                      value={inventoryFilter.warehouse}
                      onChange={(e) =>
                        setInventoryFilter((prev) => ({
                          ...prev,
                          warehouse: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="inventory-product">Product</Label>
                    <Input
                      id="inventory-product"
                      placeholder="Filter by product..."
                      value={inventoryFilter.product}
                      onChange={(e) =>
                        setInventoryFilter((prev) => ({
                          ...prev,
                          product: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="inventory-status">Status</Label>
                    <Select
                      value={inventoryFilter.status}
                      onValueChange={(value) =>
                        setInventoryFilter((prev) => ({
                          ...prev,
                          status: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="in-stock">In Stock</SelectItem>
                        <SelectItem value="out-of-stock">
                          Out of Stock
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setInventoryFilter({
                          warehouse: "",
                          product: "",
                          status: "all",
                        })
                      }
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Product Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Warehouse
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Unit Cost
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Value
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredInventory.map((item: any, i) => (
                        <tr
                          key={i}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.displayName ||
                              item.name ||
                              item.productName ||
                              "Unknown Product"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.displayWarehouseName ||
                              item.warehouseName ||
                              "Unknown Warehouse"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className="font-semibold">
                              {item.quantity || 0}
                            </span>
                            {item.unit && (
                              <span className="text-gray-500 ml-1">
                                ({item.unit})
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatCurrency(
                              item.unitCost || item.averageCost || 0
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">
                            {formatCurrency(
                              item.totalValue ||
                                (item.quantity || 0) *
                                  (item.unitCost || item.averageCost || 0)
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge
                              variant={
                                item.quantity > 0 ? "default" : "destructive"
                              }
                              className="text-xs"
                            >
                              {item.quantity > 0 ? "In Stock" : "Out of Stock"}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                      {filteredInventory.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-8 text-center text-sm text-gray-500"
                          >
                            {isFilterActive
                              ? "No inventory data matches the current filters"
                              : "No inventory data available"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                    {filteredInventory.length > 0 && (
                      <tfoot className="bg-gray-50 border-t">
                        <tr>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            Total Items
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {filteredInventory.length} items
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {filteredInventory.reduce(
                              (sum, item) => sum + (item.quantity || 0),
                              0
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {formatCurrency(
                              filteredInventory.reduce(
                                (sum, item) =>
                                  sum +
                                  (item.unitCost || item.averageCost || 0),
                                0
                              ) / filteredInventory.length
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {formatCurrency(
                              filteredInventory.reduce(
                                (sum, item) =>
                                  sum +
                                  (item.totalValue ||
                                    (item.quantity || 0) *
                                      (item.unitCost || item.averageCost || 0)),
                                0
                              )
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {
                              filteredInventory.filter(
                                (item) => item.quantity > 0
                              ).length
                            }{" "}
                            in stock
                            {isFilterActive && (
                              <span className="text-xs text-gray-500 ml-2">
                                (from {inventory.length} total)
                              </span>
                            )}
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="movement">
              <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">Product Movement</h3>
                <p className="text-sm text-muted-foreground">
                  Stock movement tracking and analysis
                </p>
              </div>

              {/* Product Movement Filters */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <div>
                    <Label htmlFor="movement-warehouse">Warehouse</Label>
                    <Input
                      id="movement-warehouse"
                      placeholder="Filter by warehouse..."
                      value={movementFilter.warehouse}
                      onChange={(e) =>
                        setMovementFilter((prev) => ({
                          ...prev,
                          warehouse: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="movement-product">Product</Label>
                    <Input
                      id="movement-product"
                      placeholder="Filter by product..."
                      value={movementFilter.product}
                      onChange={(e) =>
                        setMovementFilter((prev) => ({
                          ...prev,
                          product: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="movement-type">Movement Type</Label>
                    <Select
                      value={movementFilter.type}
                      onValueChange={(value) =>
                        setMovementFilter((prev) => ({ ...prev, type: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="in">In</SelectItem>
                        <SelectItem value="out">Out</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="movement-reference">Reference Type</Label>
                    <Select
                      value={movementFilter.referenceType}
                      onValueChange={(value) =>
                        setMovementFilter((prev) => ({
                          ...prev,
                          referenceType: value,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select reference" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All References</SelectItem>
                        <SelectItem value="purchase">Purchase</SelectItem>
                        <SelectItem value="sales">Sales</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setMovementFilter({
                          warehouse: "",
                          product: "",
                          type: "all",
                          referenceType: "all",
                        })
                      }
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Product Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Warehouse
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Movement Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Quantity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Reference
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredStockMovements.map((movement: any, i) => (
                        <tr
                          key={i}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {safeDateString(
                              movement.date || movement.createdAt
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {movement.displayProductName || "Unknown Product"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {movement.displayWarehouseName ||
                              "Unknown Warehouse"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge
                              variant={
                                movement.type === "in" ||
                                movement.movementType === "IN"
                                  ? "default"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {movement.type === "in" ||
                              movement.movementType === "IN"
                                ? "IN"
                                : "OUT"}
                            </Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className="font-semibold">
                              {movement.quantity || 0}
                            </span>
                            {movement.unit && (
                              <span className="text-gray-500 ml-1">
                                ({movement.unit})
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {movement.displayReferenceName ||
                              movement.reference ||
                              movement.referenceNumber ||
                              "-"}
                          </td>
                        </tr>
                      ))}
                      {filteredStockMovements.length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
                            className="px-6 py-8 text-center text-sm text-gray-500"
                          >
                            {isFilterActive
                              ? "No movement data matches the current filters"
                              : "No movement data available"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                    {filteredStockMovements.length > 0 && (
                      <tfoot className="bg-gray-50 border-t">
                        <tr>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            Total Movements
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {filteredStockMovements.length}
                            {isFilterActive && (
                              <span className="text-xs text-gray-500 ml-2">
                                (from {stockMovements.length} total)
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {/* Warehouse summary could go here if needed */}-
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {
                              filteredStockMovements.filter(
                                (m) =>
                                  m.type === "in" || m.movementType === "IN"
                              ).length
                            }{" "}
                            IN /{" "}
                            {
                              filteredStockMovements.filter(
                                (m) =>
                                  m.type === "out" || m.movementType === "OUT"
                              ).length
                            }{" "}
                            OUT
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            {filteredStockMovements.reduce(
                              (sum, m) => sum + (m.quantity || 0),
                              0
                            )}
                          </td>
                          <td className="px-6 py-3 text-sm font-semibold text-gray-900">
                            -
                          </td>
                        </tr>
                      </tfoot>
                    )}
                  </table>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default function ReportsModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <ReportsModule />
    </ErrorBoundary>
  );
}
