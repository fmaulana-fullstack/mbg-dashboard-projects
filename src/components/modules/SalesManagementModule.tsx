// src/components/modules/SalesManagementModule.tsx

import React, { useState, useEffect } from "react";
import {
  formatCurrency,
  formatNumber,
  calculateItemTotal,
} from "@/utils/formatters";
import {
  SalesOrder,
  Invoice,
  ARAPRecord,
  SalesStatusHistory,
  InvoiceStatusHistory,
  SalesOrderItem,
  InvoiceItem,
} from "@/types/sales";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Plus,
  Edit,
  Trash2,
  FileText,
  Printer,
  Eye,
  Calendar,
  Truck,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle,
  ShoppingCart,
  Receipt,
  CreditCard,
  Download,
  Send,
  Settings,
  RefreshCw,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { getProducts } from "@/services/productService";
import { getSekolahs } from "@/services/sekolahService";
import { getDapurs } from "@/services/dapurService";
import { getKoperasis } from "@/services/koperasiService";
import { getSuppliers } from "@/services/supplierService";
import { getPurchaseOrders } from "@/services/purchaseOrderService";
import { getPurchaseRequests } from "@/services/purchaseRequestService";
import { getSalesOrders, deleteSalesOrder } from "@/services/salesOrderService";
import { getInvoices, markInvoiceAsPaid } from "@/services/invoiceService";
import { getAllARAPData, updateARAPStatus } from "@/services/arapService";
import { useAuth } from "@/contexts/AuthContext";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { useGlobalLoading } from "@/contexts/GlobalLoadingContext";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { useQueryClient } from "@tanstack/react-query";

const formatDate = (date: string | Date | undefined): string => {
  if (!date) return "-";
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};

const SalesManagementModule = () => {
  const { user } = useAuth();
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [purchaseRequests, setPurchaseRequests] = useState<any[]>([]);
  const [filteredSalesOrders, setFilteredSalesOrders] = useState<SalesOrder[]>(
    []
  );
  const [filteredPurchaseRequests, setFilteredPurchaseRequests] = useState<
    any[]
  >([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [sekolahList, setSekolahList] = useState<any[]>([]);
  const [dapurList, setDapurList] = useState<any[]>([]);
  const [koperasiList, setKoperasiList] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SalesOrder | null>(null);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  // Set tab aktif sesuai role user
  useEffect(() => {
    if (!activeTab && user) {
      if (user.role === "akunting" && user.entityType === "koperasi") {
        setActiveTab("sales-request");
      } else {
        setActiveTab("sales-orders");
      }
    }
  }, [user, activeTab]);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusItemEditing, setStatusItemEditing] = useState<SalesOrder | null>(
    null
  );
  const [newStatus, setNewStatus] = useState("");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentItem, setPaymentItem] = useState<Invoice | ARAPRecord | null>(
    null
  );
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentNotes, setPaymentNotes] = useState("");
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SalesOrder | null>(null);
  const { printDocument } = usePrinterSettings();
  const { withModuleLoading } = useModuleLoading("Sales Management");
  const { withLoading } = useGlobalLoading();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (user && salesOrders.length > 0) {
      // Filter out inactive sales orders first
      const activeSalesOrders = (salesOrders || []).filter(
        (so) => so?.isActive === true
      );
      console.log(
        "SalesManagementModule: Filtering out inactive sales orders:",
        {
          total: salesOrders?.length || 0,
          active: activeSalesOrders.length,
          inactive: (salesOrders?.length || 0) - activeSalesOrders.length,
        }
      );

      if (user.role === "superadmin") {
        setFilteredSalesOrders(activeSalesOrders);
        return;
      }

      // Jika koperasi akunting, tampilkan SO dari dapur (PO yang telah dikonversi menjadi SO)
      if (user.entityType === "koperasi" && user.role === "akunting") {
        console.log(
          "SalesManagementModule: Filtering for koperasi akunting user"
        );
        console.log(
          "SalesManagementModule: Total active sales orders before filtering:",
          activeSalesOrders.length
        );

        const filtered = activeSalesOrders.filter((so) => {
          const isDapurPO = so.sourceType === "DAPUR_PO";
          const isTargetDapur = so.targetEntityType === "dapur";
          const isEntityDapur = so.entityType === "dapur";

          console.log("SalesManagementModule: Checking SO:", {
            id: so._id,
            soNumber: so.soNumber,
            sourceType: so.sourceType,
            targetEntityType: so.targetEntityType,
            entityType: so.entityType,
            isDapurPO,
            isTargetDapur,
            isEntityDapur,
          });

          return isDapurPO || isTargetDapur || isEntityDapur;
        });

        console.log(
          "SalesManagementModule: Filtered Sales Orders for koperasi akunting (showing Dapur POs):",
          filtered.length
        );
        setFilteredSalesOrders(filtered);
        return;
      }

      // FIX: Tampilkan SO milik koperasi (entityId === user.entityId)
      const filtered = activeSalesOrders.filter((so) => {
        return so.entityId === user.entityId || so.createdBy === user.id;
      });
      setFilteredSalesOrders(filtered);
    } else {
      // Filter out inactive sales orders even when no user
      const activeSalesOrders = (salesOrders || []).filter(
        (so) => so?.isActive === true
      );
      setFilteredSalesOrders(activeSalesOrders);
    }
  }, [user, salesOrders]);

  useEffect(() => {
    // Filter out inactive sales orders first
    let filtered = (salesOrders || []).filter((so) => so?.isActive === true);

    // Filter berdasarkan user role dan entity
    if (user && filtered.length > 0) {
      if (user.role === "superadmin") {
        // Keep all active sales orders for superadmin
        filtered = filtered;
      } else if (user.entityType === "koperasi" && user.role === "akunting") {
        // Koperasi akunting melihat SO milik koperasi mereka (termasuk yang dibuat dari PO dapur)
        filtered = filtered.filter((so) => {
          const soAny = so as any;
          const isOwnSO = so.entityId === user.entityId;
          const isFromDapurPO =
            soAny.sourcePOId && so.entityType === "KOPERASI";
          const isDapurRelated =
            soAny.sourceType === "DAPUR_PO" ||
            so.targetEntityType === "dapur" ||
            so.entityType === "dapur";

          console.log(
            "SalesManagementModule: Checking SO for koperasi akunting:",
            {
              soNumber: so.soNumber,
              entityId: so.entityId,
              userEntityId: user.entityId,
              sourcePOId: soAny.sourcePOId,
              entityType: so.entityType,
              sourceType: soAny.sourceType,
              targetEntityType: so.targetEntityType,
              isOwnSO,
              isFromDapurPO,
              isDapurRelated,
            }
          );

          return isOwnSO || isFromDapurPO || isDapurRelated;
        });
      } else {
        // Entitas lain hanya melihat SO milik mereka
        filtered = filtered.filter((so) => {
          return so.entityId === user.entityId || so.createdBy === user.id;
        });
      }
    }

    // Filter berdasarkan search term
    if (search) {
      filtered = filtered.filter(
        (so) =>
          so.soNumber.toLowerCase().includes(search.toLowerCase()) ||
          so.targetEntityName.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter berdasarkan status
    if (statusFilter !== "all") {
      filtered = filtered.filter((so) => so.status === statusFilter);
    }

    setFilteredSalesOrders(filtered);

    // Additional debugging for koperasi akunting users
    if (user?.entityType === "koperasi" && user?.role === "akunting") {
      console.log(
        "SalesManagementModule: Final filtered Sales Orders for koperasi akunting:",
        filtered.length
      );
      if (filtered.length > 0) {
        console.log("SalesManagementModule: Sample filtered SO:", {
          soNumber: filtered[0].soNumber,
          entityId: filtered[0].entityId,
          entityType: filtered[0].entityType,
          status: filtered[0].status,
        });
      }
    }
  }, [search, statusFilter, salesOrders, user]);

  // Filter Purchase Requests untuk Sales Request tab
  useEffect(() => {
    let filtered = purchaseRequests;

    // Filter berdasarkan user role dan entity
    if (user && purchaseRequests.length > 0) {
      if (user.role === "superadmin") {
        filtered = purchaseRequests;
      } else if (user.entityType === "koperasi" && user.role === "akunting") {
        // Koperasi akunting melihat PR dari dapur yang terkait
        filtered = purchaseRequests.filter((pr) => {
          return pr.entityType === "dapur";
        });
      } else {
        // Entitas lain hanya melihat PR milik mereka
        filtered = purchaseRequests.filter((pr) => {
          return pr.entityId === user.entityId || pr.createdBy === user.id;
        });
      }
    }

    // Filter berdasarkan search term
    if (search) {
      filtered = filtered.filter(
        (pr) =>
          pr.prNumber.toLowerCase().includes(search.toLowerCase()) ||
          pr.entityName.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Filter berdasarkan status
    if (statusFilter !== "all") {
      filtered = filtered.filter((pr) => pr.status === statusFilter);
    }

    setFilteredPurchaseRequests(filtered);
  }, [search, statusFilter, purchaseRequests, user]);

  const loadData = async () => {
    try {
      await withLoading(async () => {
        setLoading(true);
        setError(null);

        // Invalidate React Query cache for sales orders to ensure fresh data
        await queryClient.invalidateQueries({ queryKey: ["salesOrders"] });
        console.log(
          "🔍 Invalidated React Query cache for sales orders during manual refresh"
        );

        // Load all required data
        const [
          productsData,
          sekolahData,
          dapurData,
          koperasiData,
          suppliersData,
          purchaseOrders,
          purchaseRequestsData,
          salesOrdersData,
          invoicesData,
        ] = await Promise.all([
          getProducts(),
          getSekolahs(),
          getDapurs(),
          getKoperasis(),
          getSuppliers(),
          getPurchaseOrders(), // Ambil PO dari backend
          getPurchaseRequests(), // Ambil PR dari backend
          getSalesOrders(), // Ambil SO dari backend
          getInvoices(), // Ambil invoices dari backend
        ]);

        setProducts(productsData);
        setSekolahList(sekolahData);
        setDapurList(dapurData);
        setKoperasiList(koperasiData);
        setSuppliers(suppliersData);
        setPurchaseRequests((purchaseRequestsData || []) as any[]);
        setSalesOrders((salesOrdersData || []) as SalesOrder[]);
        setInvoices((invoicesData || []) as Invoice[]);

        // Debug logging for Purchase Requests
        console.log(
          "SalesManagementModule: Purchase Requests loaded:",
          purchaseRequestsData?.length || 0
        );
        if (purchaseRequestsData && purchaseRequestsData.length > 0) {
          const samplePR = purchaseRequestsData[0] as any;
          console.log("SalesManagementModule: Sample Purchase Request:", {
            id: samplePR._id,
            prNumber: samplePR.prNumber,
            entityId: samplePR.entityId,
            entityType: samplePR.entityType,
            requestDate: samplePR.requestDate,
            requiredDate: samplePR.requiredDate,
            status: samplePR.status,
          });
        }

        // Debug logging for Sales Orders
        console.log(
          "SalesManagementModule: Sales Orders loaded:",
          salesOrdersData?.length || 0
        );
        if (salesOrdersData && salesOrdersData.length > 0) {
          const sampleSO = salesOrdersData[0] as any;
          console.log("SalesManagementModule: Sample Sales Order:", {
            id: sampleSO._id,
            soNumber: sampleSO.soNumber,
            entityId: sampleSO.entityId,
            entityType: sampleSO.entityType,
            sourcePOId: sampleSO.sourcePOId,
            sourceType: sampleSO.sourceType,
            targetEntityType: sampleSO.targetEntityType,
            status: sampleSO.status,
          });
        }

        // Debug logging for suppliers
        console.log(
          "SalesManagementModule: Suppliers loaded:",
          suppliersData?.length || 0
        );
        console.log(
          "SalesManagementModule: Sample suppliers:",
          suppliersData?.slice(0, 3)
        );
        if (suppliersData && suppliersData.length > 0) {
          console.log("SalesManagementModule: First supplier structure:", {
            id: suppliersData[0]._id,
            name: suppliersData[0].name,
            entityName: suppliersData[0].entityName,
          });
        }

        // Debug logging for purchase orders
        console.log(
          "SalesManagementModule: Purchase Orders loaded:",
          purchaseOrders?.length || 0
        );
        if (purchaseOrders && purchaseOrders.length > 0) {
          const dapurPOs = purchaseOrders.filter(
            (po) =>
              po.entityType === "dapur" && po.status === "received_by_koperasi"
          );
          console.log(
            "SalesManagementModule: Dapur POs with received_by_koperasi status:",
            dapurPOs.length
          );
          if (dapurPOs.length > 0) {
            console.log("SalesManagementModule: Sample Dapur PO:", {
              id: dapurPOs[0]._id,
              entityType: dapurPOs[0].entityType,
              entityId: dapurPOs[0].entityId,
              targetEntityId: dapurPOs[0].targetEntityId,
              status: dapurPOs[0].status,
            });
          }
        }

        // Debug logging for products with supplierIds
        console.log("SalesManagementModule: Products with supplierIds:");
        productsData?.forEach((product, index) => {
          if (product.supplierIds && product.supplierIds.length > 0) {
            console.log(`Product ${index}:`, {
              name: product.name,
              supplierIds: product.supplierIds,
              supplierIdsType: typeof product.supplierIds,
              isArray: Array.isArray(product.supplierIds),
            });
          }
        });

        // Helper function to safely convert to Date and then to ISO string
        const safeToISOString = (dateValue: any): string => {
          try {
            if (!dateValue) return new Date().toISOString();
            if (dateValue instanceof Date) return dateValue.toISOString();
            if (typeof dateValue === "string")
              return new Date(dateValue).toISOString();
            return new Date().toISOString();
          } catch (error) {
            console.warn(
              "Error converting date to ISO string:",
              dateValue,
              error
            );
            return new Date().toISOString();
          }
        };

        // Filter PO dari dapur yang statusnya received_by_koperasi
        // But only create virtual SOs for POs that don't have corresponding real SOs
        const soFromDapurPO = purchaseOrders
          .filter(
            (po) =>
              po.status === "received_by_koperasi" &&
              po.entityType.toUpperCase() === "DAPUR"
          )
          .filter((po) => {
            // Check if a real SO already exists for this PO
            const existingSO = salesOrdersData?.find(
              (so) => (so as any).sourcePOId === po._id
            );
            return !existingSO; // Only create virtual SO if no real SO exists
          })
          .map((po) => {
            return {
              _id: po._id,
              soNumber: `SO-${po.poNumber.substring(3)}` || po._id, // Generate nomor SO dari PO number
              orderDate: safeToISOString(po.orderDate || po.createdAt),
              deliveryDate: safeToISOString(po.expectedDate || po.createdAt),
              status: "approved" as const, // Map confirmed to approved
              items: po.items.map((item) => ({
                productId: item.productId,
                productName:
                  productsData.find((p) => p._id === item.productId)?.name ||
                  "",
                quantity: item.quantity,
                unit: item.unit,
                unitPrice: item.unitPrice || 0,
                totalPrice: item.totalPrice || 0,
                deliveredQuantity: 0,
              })),
              subtotal: po.subtotal || 0,
              tax: po.tax || 0,
              total: po.total || 0,
              deliveryAddress: po.deliveryAddress || "",
              notes: "",
              createdAt: safeToISOString(po.createdAt),
              updatedAt: safeToISOString(po.updatedAt),
              createdBy: po.createdBy || "",
              isActive: po.isActive !== false,
              entityId: po.targetEntityId, // Koperasi sebagai pemilik SO
              entityType: "koperasi",
              entityName:
                koperasiData.find((k) => k._id === po.targetEntityId)?.name ||
                "",
              targetEntityId: po.entityId, // Dapur sebagai customer
              targetEntityType: "dapur",
              targetEntityName:
                dapurData.find((d) => d._id === po.entityId)?.name || "",
              statusHistory: [],
              sourcePOId: po._id,
              sourceType: "DAPUR_PO", // Flag untuk menandai bahwa ini adalah SO yang dibuat dari PO dapur
            };
          });

        // Gabungkan SO dari PO dapur dengan SO yang sudah ada
        const combinedSalesOrders = [
          ...(salesOrdersData || []),
          ...(soFromDapurPO as SalesOrder[]),
        ];

        // Log hasil gabungan untuk debugging
        console.log("SalesManagementModule: Combined Sales Orders:", {
          existingSalesOrders: salesOrdersData?.length || 0,
          soFromDapurPO: soFromDapurPO.length || 0,
          total: combinedSalesOrders.length,
        });

        // Debug: Log SOs with convertedToInvoiceId
        const convertedSOs = combinedSalesOrders.filter(
          (so) => (so as any).convertedToInvoiceId
        );
        console.log(
          "SalesManagementModule: SOs with convertedToInvoiceId:",
          convertedSOs.map((so) => ({
            id: so._id,
            soNumber: so.soNumber,
            status: so.status,
            convertedToInvoiceId: (so as any).convertedToInvoiceId,
            sourcePOId: (so as any).sourcePOId,
          }))
        );

        setSalesOrders(combinedSalesOrders);

        setLoading(false);
      }, "Loading Sales Management data...");
    } catch (error) {
      console.error("Error loading data:", error);
      setError("Failed to load data. Please try again.");
      setLoading(false);
    }
  };

  const handleCreateItem = () => {
    // Jika sedang di tab sales-request, pindah ke tab sales-orders
    if (activeTab === "sales-request") {
      setActiveTab("sales-orders");
    }
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: SalesOrder) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleEditPurchaseRequest = (pr: any) => {
    console.log("handleEditPurchaseRequest called with:", pr);

    try {
      // Convert PR to SO format for editing
      const soFromPR: SalesOrder = {
        _id: pr._id,
        soNumber: pr.prNumber,
        orderDate: pr.requestDate,
        deliveryDate: pr.requiredDate,
        status: pr.status,
        items:
          pr.items?.map((item: any) => ({
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.buyPrice || 0,
            totalPrice: (item.buyPrice || 0) * item.quantity,
            deliveredQuantity: 0,
          })) || [],
        subtotal:
          pr.items?.reduce(
            (sum: number, item: any) =>
              sum + (item.buyPrice || 0) * item.quantity,
            0
          ) || 0,
        tax: 0,
        total:
          pr.items?.reduce(
            (sum: number, item: any) =>
              sum + (item.buyPrice || 0) * item.quantity,
            0
          ) || 0,
        deliveryAddress: pr.deliveryAddress || "",
        notes: pr.notes || "",
        entityId: pr.entityId,
        entityType: pr.entityType,
        entityName: pr.entityName,
        targetEntityId: pr.targetEntityId || pr.entityId,
        targetEntityType: pr.targetEntityType || pr.entityType,
        targetEntityName: pr.targetEntityName || pr.entityName,
        createdAt: pr.createdAt,
        updatedAt: pr.updatedAt,
        createdBy: pr.createdBy,
        isActive: pr.isActive,
        statusHistory: pr.statusHistory || [],
      };

      console.log("Converted SO from PR:", soFromPR);

      setEditingItem(soFromPR);
      setIsFormOpen(true);

      console.log("Modal should be open now. isFormOpen:", true);
    } catch (error) {
      console.error("Error in handleEditPurchaseRequest:", error);
      toast({
        title: "Error",
        description: "Failed to open edit modal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteItem = async (item: SalesOrder) => {
    try {
      await withLoading(async () => {
        // Call actual API to delete from backend
        const success = await deleteSalesOrder(item._id);

        if (success) {
          // Refresh data from backend instead of just updating local state
          // This ensures we get the latest data and any inactive items are properly filtered
          console.log("🔍 Refreshing sales orders data after deletion...");
          const freshSalesOrdersData = await getSalesOrders();
          setSalesOrders((freshSalesOrdersData || []) as SalesOrder[]);

          // Invalidate React Query cache for sales orders to ensure other components get fresh data
          await queryClient.invalidateQueries({ queryKey: ["salesOrders"] });
          console.log("🔍 Invalidated React Query cache for sales orders");

          toast({
            title: "Success",
            description: "Sales order deleted successfully.",
          });
        } else {
          toast({
            title: "Error",
            description: "Failed to delete sales order. Please try again.",
            variant: "destructive",
          });
        }
      }, "Deleting sales order...");
    } catch (error: any) {
      console.error("Error deleting sales order:", error);
      toast({
        title: "Error",
        description:
          error.message || "Failed to delete sales order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (formData: any) => {
    try {
      await withLoading(
        async () => {
          const dataToSubmit = {
            ...formData,
            createdBy: user?.id,
          };

          if (editingItem) {
            // Check if this is a Purchase Request (has prNumber) or Sales Order
            if (
              editingItem.soNumber &&
              editingItem.soNumber.startsWith("PR-")
            ) {
              // Update Purchase Request
              setPurchaseRequests((prev) =>
                prev.map((pr) =>
                  pr._id === editingItem._id
                    ? {
                        ...pr,
                        requestDate: dataToSubmit.orderDate,
                        requiredDate: dataToSubmit.deliveryDate,
                        items: dataToSubmit.items.map((item: any) => ({
                          productId: item.productId,
                          productName: item.productName,
                          quantity: item.quantity,
                          unit: item.unit,
                          buyPrice: item.unitPrice,
                        })),
                        notes: dataToSubmit.notes,
                        updatedAt: new Date().toISOString(),
                      }
                    : pr
                )
              );
              toast({
                title: "Success",
                description: "Purchase request updated successfully.",
              });
            } else {
              // Update Sales Order
              setSalesOrders((prev) =>
                prev.map((so) =>
                  so._id === editingItem._id
                    ? {
                        ...so,
                        ...dataToSubmit,
                        updatedAt: new Date().toISOString(),
                      }
                    : so
                )
              );
              toast({
                title: "Success",
                description: "Sales order updated successfully.",
              });
            }
          } else {
            // Mock create - replace with actual API call
            const newSalesOrder: SalesOrder = {
              _id: Date.now().toString(),
              soNumber: `SO-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(salesOrders.length + 1).padStart(3, "0")}`,
              ...dataToSubmit,
              status: "draft",
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              isActive: true,
              statusHistory: [
                {
                  status: "draft",
                  by: user?.id || "system",
                  at: new Date().toISOString(),
                  notes: "Order created",
                },
              ],
            };
            setSalesOrders((prev) => [...prev, newSalesOrder]);
            toast({
              title: "Success",
              description: "Sales order created successfully.",
            });
          }
          setIsFormOpen(false);
          setEditingItem(null);
        },
        `${editingItem ? "Updating" : "Creating"} sales order...`
      );
    } catch (error) {
      console.error("Error saving sales order:", error);
      toast({
        title: "Error",
        description: "Failed to save sales order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintItem = async (item: SalesOrder) => {
    try {
      await printDocument("sales_order", {
        ...item,
        entityName: item.entityName || (user?.entityName ?? "MBG System"),
        customerName: item.targetEntityName || item.entityName || "N/A",
      });
    } catch (error) {
      console.error("Error printing document:", error);
      toast({
        title: "Error",
        description: "Failed to print document. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleConvertPRtoPO = async (pr: any) => {
    try {
      await withLoading(async () => {
        // Mock conversion - replace with actual API call
        toast({
          title: "Success",
          description:
            "Purchase Request converted to Purchase Order successfully.",
        });
      }, "Converting PR to PO...");
    } catch (error) {
      console.error("Error converting PR to PO:", error);
      toast({
        title: "Error",
        description: "Failed to convert PR to PO. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleGenerateInvoice = async (so: SalesOrder) => {
    try {
      console.log("🔍 DEBUG - handleGenerateInvoice called with SO:", {
        id: so._id,
        soNumber: so.soNumber,
        status: so.status,
        convertedToInvoiceId: (so as any).convertedToInvoiceId,
        sourcePOId: (so as any).sourcePOId,
      });

      await withLoading(async () => {
        const { generateInvoiceFromSO } = await import(
          "@/services/salesOrderService"
        );
        const result = await generateInvoiceFromSO(
          so._id!,
          "Invoice generated from Sales Order"
        );

        console.log("🔍 DEBUG - Invoice generation result:", {
          invoice: result.invoice,
          salesOrder: result.salesOrder,
          success: !!result.invoice,
        });

        toast({
          title: "Success",
          description: `Invoice ${result.invoice?.invoiceNumber || "generated"} successfully. Sales Order status updated to converted_to_invoice.`,
        });

        // Reload data to reflect the changes
        await loadData();
      }, "Generating invoice...");
    } catch (error) {
      console.error("Error generating invoice:", error);
      toast({
        title: "Error",
        description: "Failed to generate invoice. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleOpenStatusDialog = (item: SalesOrder) => {
    setStatusItemEditing(item);
    setNewStatus(item.status);
    setStatusDialogOpen(true);
  };

  const handleChangeStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusItemEditing) return;

    try {
      await withModuleLoading(async () => {
        // Mock status update - replace with actual API call
        setSalesOrders((prev) =>
          prev.map((so) =>
            so._id === statusItemEditing._id
              ? {
                  ...so,
                  status: newStatus as any,
                  updatedAt: new Date().toISOString(),
                  statusHistory: [
                    ...so.statusHistory,
                    {
                      status: newStatus,
                      by: user?.id || "system",
                      at: new Date().toISOString(),
                      notes: `Status changed to ${newStatus}`,
                    },
                  ],
                }
              : so
          )
        );
        setStatusDialogOpen(false);
        setStatusItemEditing(null);
        setNewStatus("");
      }, "Updating sales order status...");

      toast({
        title: "Success",
        description: "Status updated successfully.",
      });
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewDetails = (item: SalesOrder) => {
    console.log("🔍 DEBUG - handleViewDetails called with item:", item);
    console.log("🔍 DEBUG - Item soNumber:", item.soNumber);
    console.log("🔍 DEBUG - Item orderDate:", item.orderDate);
    console.log("🔍 DEBUG - Item deliveryDate:", item.deliveryDate);
    console.log("🔍 DEBUG - Item total:", item.total);
    setSelectedItem(item);
    setDetailDialogOpen(true);
  };

  // Invoice handlers
  const handleViewInvoiceDetails = (invoice: Invoice) => {
    setSelectedItem(invoice as any);
    setDetailDialogOpen(true);
  };

  const handleMarkInvoiceAsPaid = async (invoice: Invoice) => {
    try {
      await withLoading(async () => {
        await markInvoiceAsPaid(invoice._id);
        toast({
          title: "Success",
          description: "Invoice marked as paid successfully.",
        });
        loadData(); // Reload data
      }, "Marking invoice as paid...");
    } catch (error) {
      console.error("Error marking invoice as paid:", error);
      toast({
        title: "Error",
        description: "Failed to mark invoice as paid. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintInvoice = async (invoice: Invoice) => {
    try {
      await printDocument("invoice", {
        ...invoice,
        entityName: user?.entityName || "MBG System",
      });
    } catch (error) {
      console.error("Error printing invoice:", error);
      toast({
        title: "Error",
        description: "Failed to print invoice. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "confirmed":
        return "bg-blue-100 text-blue-800";
      case "sent_to_dapur":
        return "bg-yellow-100 text-yellow-800";
      case "received_by_dapur":
        return "bg-orange-100 text-orange-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return "Rp 0";
    }
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const formatDate = (dateString: string | Date | null | undefined) => {
    if (!dateString) return "-";
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (error) {
      console.error("Error formatting date:", dateString, error);
      return "-";
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "approved":
      case "completed":
      case "confirmed":
        return "default";
      case "rejected":
      case "cancelled":
        return "destructive";
      case "draft":
        return "secondary";
      case "submitted":
      case "sent_to_koperasi":
      case "received_by_koperasi":
        return "outline";
      case "converted":
      case "converted_to_invoice":
      case "converted_to_ap":
        return "default";
      default:
        return "outline";
    }
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadData}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Sales Management
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  onClick={loadData}
                  variant="outline"
                  size="sm"
                  disabled={loading}
                >
                  <RefreshCw
                    className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </Button>
                <Button onClick={handleCreateItem} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Sales Order
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-4"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger
              value="sales-request"
              className="flex items-center gap-2"
            >
              <ShoppingCart className="h-4 w-4" />
              Sales Request
            </TabsTrigger>
            <TabsTrigger
              value="sales-orders"
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Sales Orders
            </TabsTrigger>
          </TabsList>

          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex gap-4 items-center">
                <div className="flex-1">
                  <Input
                    placeholder="Search..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="sent_to_koperasi">
                        Sent to Koperasi
                      </SelectItem>
                      <SelectItem value="received_by_koperasi">
                        Received by Koperasi
                      </SelectItem>
                      <SelectItem value="converted_to_invoice">
                        Converted to Invoice
                      </SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Sales Orders Tab */}
          <TabsContent value="sales-orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Sales Orders
                </CardTitle>
                <CardDescription>
                  Manage and track all sales orders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="overflow-x-auto">
                    <table className="min-w-full border text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-3 py-2 border text-left">
                            SO Number
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Supplier
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Order Date
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Delivery Date
                          </th>
                          <th className="px-3 py-2 border text-left">Items</th>
                          <th className="px-3 py-2 border text-left">
                            Total Amount
                          </th>
                          <th className="px-3 py-2 border text-left">Status</th>
                          <th className="px-3 py-2 border text-left">
                            Created
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSalesOrders.map((item) => (
                          <tr key={item._id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 border">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-blue-400" />
                                <div className="font-medium">
                                  {item.soNumber}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {item.supplierName ||
                                  suppliers.find(
                                    (s) => s._id === item.supplierId
                                  )?.name ||
                                  "-"}
                              </div>
                              <div className="text-xs text-gray-500">
                                {item.supplierId ? "Supplier" : "No supplier"}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {formatDate(item.orderDate)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {formatDate(item.deliveryDate)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {item.items?.length || 0} items
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm font-semibold text-blue-600">
                                {formatCurrency(item.total)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="space-y-1">
                                <Badge
                                  variant={getStatusBadgeVariant(item.status)}
                                >
                                  {item.status.replace(/_/g, " ")}
                                </Badge>
                                {(item as any).convertedToInvoiceId && (
                                  <div className="text-xs text-green-600 font-medium">
                                    ✓ Invoice Generated
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-xs text-gray-500">
                                {formatDate(item.createdAt)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="flex gap-1 flex-wrap">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewDetails(item)}
                                >
                                  <Eye className="mr-1 h-3 w-3" /> View
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditItem(item)}
                                >
                                  <Edit className="mr-1 h-3 w-3" /> Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenStatusDialog(item)}
                                >
                                  <Settings className="mr-1 h-3 w-3" /> Status
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePrintItem(item)}
                                >
                                  <Printer className="mr-1 h-3 w-3" /> Print
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteItem(item)}
                                >
                                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                                </Button>

                                {/* Generate Invoice button for approved SO */}
                                {["approved", "draft"].includes(item.status) &&
                                  !(item as any).convertedToInvoiceId && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        handleGenerateInvoice(item)
                                      }
                                    >
                                      <Receipt className="mr-1 h-3 w-3" />{" "}
                                      Generate Invoice
                                    </Button>
                                  )}

                                {/* Generate PO button for PR from Dapur (Koperasi Akunting) */}
                                {user?.role === "akunting" &&
                                  user?.entityType === "koperasi" &&
                                  item.entityType === "dapur" &&
                                  item.status === "approved" && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleConvertPRtoPO(item)}
                                    >
                                      <Settings className="mr-1 h-3 w-3" />{" "}
                                      Convert to PO
                                    </Button>
                                  )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Invoices Tab */}
          <TabsContent value="invoices" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Receipt className="h-5 w-5" />
                  Invoices
                </CardTitle>
                <CardDescription>
                  Manage invoices generated from sales orders
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Search Invoice Number..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="w-48"
                    />
                  </div>
                </div>

                {loading ? (
                  <TableSkeleton />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="p-3 text-left font-medium">
                            Invoice Number
                          </th>
                          <th className="p-3 text-left font-medium">
                            Customer
                          </th>
                          <th className="p-3 text-left font-medium">
                            Invoice Date
                          </th>
                          <th className="p-3 text-left font-medium">
                            Due Date
                          </th>
                          <th className="p-3 text-left font-medium">
                            Total Amount
                          </th>
                          <th className="p-3 text-left font-medium">Status</th>
                          <th className="p-3 text-left font-medium">Created</th>
                          <th className="p-3 text-left font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredInvoices.map((invoice) => (
                          <tr key={invoice._id} className="border-t">
                            <td className="p-3">
                              <div className="font-medium">
                                {invoice.invoiceNumber}
                              </div>
                            </td>
                            <td className="p-3">
                              <div className="font-medium">
                                {invoice.targetEntityName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {invoice.targetEntityType}
                              </div>
                            </td>
                            <td className="p-3">
                              {formatDate(invoice.invoiceDate)}
                            </td>
                            <td className="p-3">
                              {formatDate(invoice.dueDate)}
                            </td>
                            <td className="p-3">
                              <div className="font-medium">
                                {formatCurrency(invoice.total)}
                              </div>
                            </td>
                            <td className="p-3">
                              <Badge className={getStatusColor(invoice.status)}>
                                {invoice.status.replace(/_/g, " ")}
                              </Badge>
                            </td>
                            <td className="p-3">
                              {formatDate(invoice.createdAt)}
                            </td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleViewInvoiceDetails(invoice)
                                  }
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {invoice.status === "sent" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleMarkInvoiceAsPaid(invoice)
                                    }
                                  >
                                    <CreditCard className="h-4 w-4" />
                                  </Button>
                                )}
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePrintInvoice(invoice)}
                                >
                                  <Printer className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sales Request Tab */}
          <TabsContent value="sales-request" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Sales Request
                </CardTitle>
                <CardDescription>
                  Receive and manage PO from dapur akunting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-md border">
                  <div className="overflow-x-auto">
                    <table className="min-w-full border text-sm">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="px-3 py-2 border text-left">
                            PO Number
                          </th>
                          <th className="px-3 py-2 border text-left">
                            From Dapur
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Order Date
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Delivery Date
                          </th>
                          <th className="px-3 py-2 border text-left">Items</th>
                          <th className="px-3 py-2 border text-left">
                            Unit Price
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Total Amount
                          </th>
                          <th className="px-3 py-2 border text-left">Status</th>
                          <th className="px-3 py-2 border text-left">
                            Created
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Show Purchase Requests from dapur */}
                        {filteredPurchaseRequests.map((item) => (
                          <tr key={item._id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 border">
                              <div className="flex items-center gap-2">
                                <ShoppingCart className="h-4 w-4 text-green-400" />
                                <div className="font-medium">
                                  {item.prNumber}
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {dapurList.find((d) => d._id === item.dapurId)
                                  ?.name ||
                                  item.entityName ||
                                  "Unknown Dapur"}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {formatDate(item.orderDate || item.requestDate)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {formatDate(
                                  item.deliveryDate || item.requiredDate
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm">
                                {item.items?.length || 0} items
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              {item.items?.length === 1 ? (
                                <div className="text-sm">
                                  {formatCurrency(
                                    parseFloat(item.items[0].unitPrice) || 0
                                  )}
                                </div>
                              ) : item.items?.length > 1 ? (
                                <div
                                  className="text-sm cursor-help"
                                  title={item.items
                                    .map(
                                      (i) =>
                                        `${i.productName || "Product"}: ${formatCurrency(parseFloat(i.unitPrice) || 0)}`
                                    )
                                    .join("\n")}
                                >
                                  <span className="underline decoration-dotted">
                                    Multiple prices
                                  </span>
                                </div>
                              ) : (
                                <div className="text-sm text-gray-400">-</div>
                              )}
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm font-semibold text-blue-600">
                                {formatCurrency(
                                  item.items?.reduce(
                                    (sum: number, itemDetail: any) => {
                                      const unitPrice =
                                        itemDetail.unitPrice !== undefined &&
                                        itemDetail.unitPrice !== null &&
                                        !isNaN(Number(itemDetail.unitPrice))
                                          ? Number(itemDetail.unitPrice)
                                          : 0;
                                      const quantity =
                                        itemDetail.quantity !== undefined &&
                                        itemDetail.quantity !== null &&
                                        !isNaN(Number(itemDetail.quantity))
                                          ? Number(itemDetail.quantity)
                                          : 0;
                                      return sum + unitPrice * quantity;
                                    },
                                    0
                                  ) || 0
                                )}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <Badge
                                variant={getStatusBadgeVariant(item.status)}
                              >
                                {item.status.replace(/_/g, " ")}
                              </Badge>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-xs text-gray-500">
                                {formatDate(item.createdAt)}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="flex gap-1 flex-wrap">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewDetails(item)}
                                >
                                  <Eye className="mr-1 h-3 w-3" /> View
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePrintItem(item)}
                                >
                                  <Printer className="mr-1 h-3 w-3" /> Print
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleEditPurchaseRequest(item)
                                  }
                                >
                                  <Edit className="mr-1 h-3 w-3" /> Edit
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Status Change Dialog */}
        <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Order Status</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleChangeStatus} className="space-y-4">
              <div>
                <Label htmlFor="status">New Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="sent_to_dapur">Sent to Dapur</SelectItem>
                    <SelectItem value="received_by_dapur">
                      Received by Dapur
                    </SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStatusDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Update Status</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Detail Dialog */}
        <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Sales Order Details</DialogTitle>
            </DialogHeader>
            {selectedItem && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Order Number</Label>
                    <p className="text-sm">
                      {selectedItem.soNumber || selectedItem.prNumber || "N/A"}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Order Date</Label>
                    <p className="text-sm">
                      {formatDate(
                        selectedItem.orderDate || selectedItem.requestDate
                      )}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Delivery Date</Label>
                    <p className="text-sm">
                      {formatDate(
                        selectedItem.deliveryDate || selectedItem.requiredDate
                      )}
                    </p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Status</Label>
                    <Badge className={getStatusColor(selectedItem.status)}>
                      {selectedItem.status?.replace(/_/g, " ") || "N/A"}
                    </Badge>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm font-medium">
                      Delivery Address
                    </Label>
                    <p className="text-sm">
                      {selectedItem.deliveryAddress || "-"}
                    </p>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Items</Label>
                  <div className="mt-2 border rounded-md">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="p-2 text-left text-sm">Product</th>
                          <th className="p-2 text-left text-sm">Quantity</th>
                          <th className="p-2 text-left text-sm">Unit Price</th>
                          <th className="p-2 text-left text-sm">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedItem.items.map((item, index) => {
                          const product = products.find(
                            (p) => p._id === item.productId
                          );
                          // Defensive fallbacks for all fields
                          const productName =
                            product?.name ||
                            item.productName ||
                            "Unknown Product";
                          const quantity =
                            item.quantity !== undefined &&
                            item.quantity !== null &&
                            !isNaN(Number(item.quantity))
                              ? Number(item.quantity)
                              : 0;
                          const unit = item.unit || product?.unit || "-";
                          // Prefer item.unitPrice, fallback to product.sellingPrice, fallback to 0
                          const unitPrice =
                            item.unitPrice !== undefined &&
                            item.unitPrice !== null &&
                            !isNaN(Number(item.unitPrice))
                              ? Number(item.unitPrice)
                              : product?.sellingPrice !== undefined &&
                                  product?.sellingPrice !== null &&
                                  !isNaN(Number(product.sellingPrice))
                                ? Number(product.sellingPrice)
                                : 0;
                          // Prefer item.totalPrice, fallback to calculated
                          const totalPrice =
                            item.totalPrice !== undefined &&
                            item.totalPrice !== null &&
                            !isNaN(Number(item.totalPrice))
                              ? Number(item.totalPrice)
                              : unitPrice * quantity;
                          
                          // Additional validation to prevent NaN display
                          const safeQuantity = isNaN(quantity) ? 0 : quantity;
                          const safeUnitPrice = isNaN(unitPrice) ? 0 : unitPrice;
                          const safeTotalPrice = isNaN(totalPrice) ? 0 : totalPrice;
                          return (
                            <tr key={index} className="border-t">
                              <td className="p-2 text-sm">{productName}</td>
                              <td className="p-2 text-sm">
                                {safeQuantity} {unit}
                              </td>
                              <td className="p-2 text-sm">
                                {formatCurrency(safeUnitPrice)}
                              </td>
                              <td className="p-2 text-sm">
                                {formatCurrency(safeTotalPrice)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <Label className="text-sm font-medium">Status History</Label>
                  <div className="mt-2 space-y-2">
                    {selectedItem.statusHistory.map((history, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 text-sm"
                      >
                        <Badge variant="outline" className="text-xs">
                          {history.status.replace(/_/g, " ")}
                        </Badge>
                        <span>by {history.by}</span>
                        <span className="text-muted-foreground">
                          {formatDate(history.at)}
                        </span>
                        {history.notes && (
                          <span className="text-muted-foreground">
                            - {history.notes}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Global Edit/Create Modal */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent
            className="max-w-4xl overflow-y-auto"
            style={{ maxHeight: "80vh" }}
          >
            <DialogHeader>
              <DialogTitle>
                {editingItem
                  ? editingItem.soNumber &&
                    editingItem.soNumber.startsWith("PR-")
                    ? "Edit Purchase Request"
                    : "Edit Sales Order"
                  : "Create Sales Order"}
              </DialogTitle>
            </DialogHeader>
            <SalesOrderForm
              user={user}
              item={editingItem}
              products={products}
              sekolahList={sekolahList}
              dapurList={dapurList}
              koperasiList={koperasiList}
              suppliers={suppliers}
              onSubmit={handleSubmitForm}
              onClose={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </ErrorBoundary>
  );
};

// Sales Order Form Component
const SalesOrderForm = ({
  user,
  item,
  products,
  sekolahList,
  dapurList,
  koperasiList,
  suppliers,
  onSubmit,
  onClose,
}: any) => {
  // Helper function to get supplier names for a product

  const [formData, setFormData] = useState({
    targetEntityId: item?.targetEntityId || "",
    targetEntityType: item?.targetEntityType || "sekolah",
    supplierId: item?.supplierId || "", // Tambahan field supplier
    orderDate: item?.orderDate
      ? new Date(item.orderDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    deliveryDate: item?.deliveryDate
      ? new Date(item.deliveryDate).toISOString().split("T")[0]
      : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0],
    deliveryAddress: item?.deliveryAddress || "", // Only populated when editing
    items: item?.items || [
      {
        productId: "",
        productName: "",
        quantity: 0,
        unit: "",
        unitPrice: 0,
        totalPrice: 0,
        deliveredQuantity: 0,
      },
    ],
    taxPercent:
      typeof item?.taxPercent === "number" ? item.taxPercent.toString() : "10",
    notes: item?.notes || "",
  });

  // Update form data when item changes (for editing)
  useEffect(() => {
    if (item) {
      console.log("SalesOrderForm: Updating form data for item:", {
        deliveryAddress: item.deliveryAddress,
        notes: item.notes,
        items: item.items?.length
      });
      setFormData({
        targetEntityId: item.targetEntityId || "",
        targetEntityType: item.targetEntityType || "sekolah",
        supplierId: item.supplierId || "",
        orderDate: item.orderDate
          ? new Date(item.orderDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        deliveryDate: item.deliveryDate
          ? new Date(item.deliveryDate).toISOString().split("T")[0]
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
              .toISOString()
              .split("T")[0],
        deliveryAddress: item.deliveryAddress || "",
        items: item.items || [
          {
            productId: "",
            productName: "",
            quantity: 0,
            unit: "",
            unitPrice: 0,
            totalPrice: 0,
            deliveredQuantity: 0,
          },
        ],
        taxPercent:
          typeof item.taxPercent === "number" ? item.taxPercent.toString() : "10",
        notes: item.notes || "",
      });
    }
  }, [item]);

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum: number, item: any) => {
      const quantity = Number(item.quantity) || 0;
      const unitPrice = Number(item.unitPrice) || 0;
      const itemTotal = quantity * unitPrice;
      return sum + itemTotal;
    }, 0);

    const taxPercent = parseFloat(formData.taxPercent) || 0;
    const tax = subtotal * (taxPercent / 100);

    return {
      subtotal,
      tax,
      total: subtotal + tax,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const { subtotal, tax, total } = calculateTotals();
    onSubmit({
      ...formData,
      taxPercent: parseFloat(formData.taxPercent) || 0,
      subtotal,
      tax,
      total,
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: "",
          productName: "",
          quantity: 0,
          unit: "pcs",
          unitPrice: 0,
          totalPrice: 0,
          deliveredQuantity: 0,
        },
      ],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_: any, i: number) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item: any, i: number) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };
          if (field === "productId") {
            const product = products.find((p: any) => p._id === value);
            if (product) {
              updatedItem.productName = product.name;
              updatedItem.unitPrice = product.price || 0;
              updatedItem.unit = product.unit || "pcs";
            }
          }
          if (field === "quantity" || field === "unitPrice") {
            const quantity = Number(updatedItem.quantity) || 0;
            const unitPrice = Number(updatedItem.unitPrice) || 0;
            updatedItem.totalPrice = quantity * unitPrice;
          }
          return updatedItem;
        }
        return item;
      }),
    }));
  };

  const getTargetEntityList = () => {
    switch (formData.targetEntityType) {
      case "sekolah":
        return sekolahList;
      case "dapur":
        return dapurList;
      case "koperasi":
        return koperasiList;
      default:
        return [];
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="targetEntityType">Target Entity Type</Label>
          <Select
            value={formData.targetEntityType}
            onValueChange={(value) => {
              setFormData((prev) => ({
                ...prev,
                targetEntityType: value,
                targetEntityId: "",
              }));
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sekolah">Sekolah</SelectItem>
              <SelectItem value="dapur">Dapur</SelectItem>
              <SelectItem value="koperasi">Koperasi</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="targetEntityId">Target Entity</Label>
          <Select
            value={formData.targetEntityId}
            onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, targetEntityId: value }));
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select entity" />
            </SelectTrigger>
            <SelectContent>
              {getTargetEntityList().map((entity: any) => (
                <SelectItem key={entity._id} value={entity._id}>
                  {entity.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Supplier Selection removed as requested */}

        <div>
          <Label htmlFor="orderDate">Order Date</Label>
          <Input
            type="date"
            value={formData.orderDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, orderDate: e.target.value }))
            }
          />
        </div>

        <div>
          <Label htmlFor="deliveryDate">Delivery Date</Label>
          <Input
            type="date"
            value={formData.deliveryDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, deliveryDate: e.target.value }))
            }
          />
        </div>
      </div>

      {/* Only show delivery address when editing an existing PR */}
      {item && item._id && (
        <div>
          <Label htmlFor="deliveryAddress">Delivery Address</Label>
          <Input
            value={formData.deliveryAddress}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                deliveryAddress: e.target.value,
              }))
            }
            placeholder="Enter delivery address"
          />
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <Label>Items</Label>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="h-4 w-4 mr-2" />
            Add Item
          </Button>
        </div>
        <div className="space-y-4">
          {formData.items.map((item: any, index: number) => (
            <div
              key={index}
              className="grid grid-cols-6 gap-4 p-4 border rounded-lg"
            >
              <div>
                <Label>Product</Label>
                <Select
                  value={item.productId}
                  onValueChange={(value) =>
                    updateItem(index, "productId", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product: any) => (
                      <SelectItem key={product._id} value={product._id}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Quantity</Label>
                <Input
                  type="text"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "quantity",
                      parseFloat(e.target.value) || 0
                    )
                  }
                />
              </div>

              <div>
                <Label>Unit</Label>
                <Input
                  value={item.unit}
                  onChange={(e) => updateItem(index, "unit", e.target.value)}
                  placeholder="pcs, kg, etc"
                />
              </div>

              <div>
                <Label>Unit Price</Label>
                <Input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(
                      index,
                      "unitPrice",
                      parseFloat(e.target.value) || 0
                    )
                  }
                  min="0"
                />
              </div>

              <div>
                <Label>Total Price</Label>
                <Input
                  type="number"
                  value={item.totalPrice}
                  readOnly
                  className="bg-muted"
                />
              </div>

              <div className="flex items-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeItem(index)}
                  disabled={formData.items.length === 1}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="taxPercent">Tax Percentage (%)</Label>
          <Input
            type="number"
            value={formData.taxPercent}
            min="0"
            max="100"
            step="0.1"
            onChange={(e) => {
              const value = parseFloat(e.target.value);
              if (isNaN(value) || value < 0) {
                setFormData((prev) => ({ ...prev, taxPercent: "0" }));
              } else if (value > 100) {
                setFormData((prev) => ({ ...prev, taxPercent: "100" }));
              } else {
                setFormData((prev) => ({
                  ...prev,
                  taxPercent: e.target.value,
                }));
              }
            }}
          />
        </div>

        <div>
          <Label>Notes</Label>
          <Input
            value={formData.notes}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, notes: e.target.value }))
            }
            placeholder="Additional notes"
          />
        </div>
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium">Subtotal:</span>
            <span className="ml-2">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(calculateTotals().subtotal)}
            </span>
          </div>
          <div>
            <span className="font-medium">Tax:</span>
            <span className="ml-2">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(calculateTotals().tax)}
            </span>
          </div>
          <div>
            <span className="font-medium">Total:</span>
            <span className="ml-2">
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(calculateTotals().total)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          {item
            ? item.soNumber && item.soNumber.startsWith("PR-")
              ? "Update Purchase Request"
              : "Update Sales Order"
            : "Create Sales Order"}
        </Button>
      </div>
    </form>
  );
};

export default SalesManagementModule;
