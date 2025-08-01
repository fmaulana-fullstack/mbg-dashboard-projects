import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  ShoppingCart,
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Send,
  CheckCircle,
  AlertCircle,
  Printer,
  RefreshCw,
  Settings,
} from "lucide-react";
import {
  getPurchaseRequests,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest,
  approvePurchaseRequest,
  submitPurchaseRequest,
  convertPRtoPO,
} from "@/services/purchaseRequestService";
import {
  getPurchaseOrders,
  createPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
  receiveByKoperasi,
  receiveBySupplier,
  autoConvertPOtoSO,
  sendToKoperasi,
  approveAndSendToKoperasi,
  generateAPFromPO,
  markPOAsReceived,
} from "@/services/purchaseOrderService";

import {
  getGoodsReceiptNotes,
  createGoodsReceiptNote,
  updateGoodsReceiptNote,
  deleteGoodsReceiptNote,
  generateInvoiceFromGRN,
  generateAPFromGRN,
  generateAPFromGRNForSupplier,
} from "@/services/goodsReceiptNoteService";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/productService";
import { getSuppliers } from "@/services/supplierService";
import { getDapurs } from "@/services/dapurService";
import { getKoperasis } from "@/services/koperasiService";
import { getWarehouses } from "@/services/warehouseService";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";

import {
  Product,
  Supplier,
  PurchaseRequest,
  PurchaseOrder,
  GoodsReceiptNote,
  Warehouse,
} from "@/lib/db";
import { Dapur } from "@/lib/entities";
import { useAuth } from "@/contexts/AuthContext";
import { generateInvoiceFromPO } from "@/services/invoiceService";
import { LoadingSpinner } from "@/components/ui/loading";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";

// ============================================================================
// PURCHASE MODULE COMPONENT
// ============================================================================

const PurchaseModule = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [activeTab, setActiveTab] = useState<"pr" | "po" | "grn">(() => {
    // Default to PR for all users
    return "pr";
  });
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>(
    []
  );
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);

  const [goodsReceipts, setGoodsReceipts] = useState<GoodsReceiptNote[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [dapurs, setDapurs] = useState<Dapur[]>([]);
  const [koperasis, setKoperasis] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState<"pr" | "po" | "grn">("pr");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [convertFromPRData, setConvertFromPRData] = useState<any>(null);

  // Status change dialog state
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedItemForStatus, setSelectedItemForStatus] = useState<any>(null);
  const [newStatus, setNewStatus] = useState<any>("");
  const [progress, setProgress] = useState(0);

  // PR to PO conversion state
  const [prToConvertId, setPrToConvertId] = useState<string | null>(null);
  const [supplierSelectionDialogOpen, setSupplierSelectionDialogOpen] =
    useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>("");
  const [conversionData, setConversionData] = useState<{
    orderDate?: string;
    expectedDate?: string;
    paymentTerms?: string;
    deliveryAddress?: string;
    taxRate?: string;
    notes?: string;
  }>({});

  // ============================================================================
  // HOOKS
  // ============================================================================

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Purchase Management");
  const { user } = useAuth();
  const { printDocument } = usePrinterSettings();
  const navigate = useNavigate();

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  const loadData = async () => {
    try {
      setProgress(10);
      await withModuleLoading(async () => {
        setLoading(true);
        setProgress(30);
        const [
          prData,
          poData,
          grnData,
          productsData,
          suppliersData,
          dapursData,
          koperasisData,
          warehousesData,
        ] = await Promise.all([
          getPurchaseRequests(),
          getPurchaseOrders(),
          getGoodsReceiptNotes(),
          getProducts(),
          getSuppliers(),
          getDapurs(),
          getKoperasis(),
          getWarehouses(),
        ]);

        console.log(
          "PurchaseModule: Setting PR data:",
          prData?.length || 0,
          "PRs"
        );
        console.log(
          "PurchaseModule: Setting PO data:",
          poData?.length || 0,
          "POs"
        );
        console.log("PurchaseModule: Sample PO data:", poData?.slice(0, 3));
        if (poData && poData.length > 0) {
          console.log(
            "PurchaseModule: PO statuses:",
            poData.map((po) => ({
              poNumber: po.poNumber,
              status: po.status,
              entityId: po.entityId,
              entityType: po.entityType,
            }))
          );
        }

        setPurchaseRequests(prData);
        setPurchaseOrders(poData);
        setGoodsReceipts(grnData);
        setProducts(productsData);
        setSuppliers(suppliersData);
        setDapurs(dapursData);
        setKoperasis(koperasisData);
        setWarehouses(warehousesData);

        // Debug logging for suppliers
        console.log(
          "PurchaseModule: Suppliers loaded:",
          suppliersData?.length || 0
        );
        console.log(
          "PurchaseModule: Sample suppliers:",
          suppliersData?.slice(0, 3)
        );
        if (suppliersData && suppliersData.length > 0) {
          console.log("PurchaseModule: First supplier structure:", {
            id: suppliersData[0]._id,
            name: suppliersData[0].name,
            entityName: suppliersData[0].entityName,
          });
        }

        // Debug logging for products with supplierIds
        console.log("PurchaseModule: Products with supplierIds:");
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

        // Debug logging
        console.log(
          "PurchaseModule: Products loaded:",
          productsData?.length || 0
        );
        console.log(
          "PurchaseModule: Sample products:",
          productsData?.slice(0, 3)
        );
        console.log("PurchaseModule: Products data type:", typeof productsData);
        console.log(
          "PurchaseModule: Is products array:",
          Array.isArray(productsData)
        );
        if (productsData && productsData.length > 0) {
          console.log("PurchaseModule: First product structure:", {
            id: productsData[0]._id,
            name: productsData[0].name,
            category: productsData[0].category,
          });
        }
        console.log("Data loaded successfully");
        setProgress(70);
      }, "Loading purchase data...");
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive",
      });
      setProgress(0);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  // ============================================================================
  // FORM HANDLERS
  // ============================================================================

  const handleCreatePR = () => {
    setEditingItem(null);
    setFormType("pr");
    setIsFormOpen(true);
  };

  const handleCreatePO = () => {
    setEditingItem(null);
    setFormType("po");
    setIsFormOpen(true);
  };

  const handleCreateGRN = () => {
    console.log(
      "PurchaseModule: Creating GRN - purchaseOrders available:",
      purchaseOrders?.length || 0
    );
    console.log("PurchaseModule: Creating GRN - user info:", {
      role: user?.role,
      entityType: user?.entityType,
      entityId: user?.entityId,
    });
    console.log(
      "PurchaseModule: Creating GRN - Sample POs:",
      purchaseOrders?.slice(0, 3)
    );

    setEditingItem(null);
    setFormType("grn");
    setIsFormOpen(true);
  };

  const handleEditItem = (item: any, type: "pr" | "po" | "grn") => {
    console.log("PurchaseModule: Editing item:", item);
    console.log(
      "PurchaseModule: Available suppliers at edit time:",
      suppliers?.length || 0
    );
    console.log("PurchaseModule: Item supplier ID:", item?.supplierId);
    console.log(
      "PurchaseModule: Supplier found:",
      suppliers?.find((s) => s._id === item?.supplierId)
    );

    // Make sure suppliers are loaded before opening the form
    if (type === "po" && (!suppliers || suppliers.length === 0)) {
      toast({
        title: "Loading...",
        description: "Please wait for suppliers to load.",
        variant: "default",
      });
      return;
    }

    setEditingItem(item);
    setFormType(type);
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string, type: "pr" | "po" | "grn") => {
    // if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await withModuleLoading(async () => {
        if (type === "pr") await deletePurchaseRequest(id);
        else if (type === "po") await deletePurchaseOrder(id);
        else if (type === "grn") await deleteGoodsReceiptNote(id);
        await loadData();
      }, `Deleting ${type.toUpperCase()}...`);
      toast({
        title: "Success",
        description: "Item deleted successfully.",
      });
    } catch (error) {
      console.error(`Error deleting ${type}:`, error);
      toast({
        title: "Error",
        description: `Failed to delete ${type.toUpperCase()}`,
        variant: "destructive",
      });
    }
  };

  const handleApprovePR = async (id: string) => {
    try {
      await withModuleLoading(async () => {
        // For now, we'll use a default supplier. In a real app, this would come from a form
        await approvePurchaseRequest(id, {
          supplierId: suppliers[0]?._id || "",
          paymentTerms: "Net 30",
          deliveryAddress: "Default Address",
        });
        await loadData();
      }, "Approving purchase request...");

      toast({
        title: "Success",
        description: "Purchase request approved successfully.",
      });
    } catch (error) {
      console.error("Error approving PR:", error);
      toast({
        title: "Error",
        description: "Failed to approve purchase request",
        variant: "destructive",
      });
    }
  };

  const handleSubmitPR = async (id: string) => {
    try {
      await withModuleLoading(async () => {
        await submitPurchaseRequest(id);
        await loadData();
      }, "Submitting purchase request...");

      toast({
        title: "Success",
        description: "Purchase request submitted successfully.",
      });
    } catch (error) {
      console.error("Error submitting PR:", error);
      toast({
        title: "Error",
        description: "Failed to submit purchase request",
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // FORM SUBMISSION HANDLER
  // ============================================================================

  const handleSubmitForm = async (formData: any) => {
    try {
      await withModuleLoading(
        async () => {
          if (formType === "pr") {
            if (editingItem) {
              await updatePurchaseRequest(editingItem._id, formData);
              toast({
                title: "Success",
                description: "PR updated successfully.",
              });
            } else {
              console.log(
                "PurchaseModule: Creating new PR with data:",
                formData
              );
              const newPR = await createPurchaseRequest(formData);
              console.log("PurchaseModule: PR created successfully:", newPR);
              toast({
                title: "Success",
                description: "PR created successfully.",
              });
            }
          } else if (formType === "po") {
            if (editingItem) {
              await updatePurchaseOrder(editingItem._id, formData);
              toast({
                title: "Success",
                description: "PO updated successfully.",
              });
            } else {
              // Check if user is koperasi akunting and set status accordingly
              const isKoperasiAkunting =
                user?.role === "akunting" && user?.entityType === "koperasi";
              const poData = {
                ...formData,
                status: isKoperasiAkunting
                  ? "received_by_koperasi"
                  : formData.status || "draft",
              };

              console.log(
                "PurchaseModule: Creating PO with status:",
                poData.status,
                "for user:",
                {
                  role: user?.role,
                  entityType: user?.entityType,
                  isKoperasiAkunting,
                }
              );

              await createPurchaseOrder(poData);
              toast({
                title: "Success",
                description: `PO created successfully${isKoperasiAkunting ? ' with status "Received by Koperasi"' : ""}.`,
              });
            }
          } else if (formType === "grn") {
            if (editingItem) {
              await updateGoodsReceiptNote(editingItem._id, formData);
              toast({
                title: "Success",
                description: "GRN updated successfully.",
              });
            } else {
              await createGoodsReceiptNote(formData);
              toast({
                title: "Success",
                description: "GRN created successfully.",
              });
            }
          }
          console.log(
            "PurchaseModule: handleSubmitForm - About to call loadData()"
          );
          await loadData();
          console.log(
            "PurchaseModule: handleSubmitForm - loadData() completed"
          );
          setIsFormOpen(false);
          setEditingItem(null);
        },
        `${editingItem ? "Updating" : "Creating"} ${formType.toUpperCase()}...`
      );
    } catch (error) {
      console.error(
        `Error ${editingItem ? "updating" : "creating"} ${formType}:`,
        error
      );
      toast({
        title: "Error",
        description: `Failed to ${editingItem ? "update" : "create"} ${formType.toUpperCase()}`,
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // STATUS CHANGE HANDLERS
  // ============================================================================

  // Handle status change for PO
  const handleChangeStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemForStatus || !newStatus) return;

    try {
      await withModuleLoading(async () => {
        await updatePurchaseOrder(selectedItemForStatus._id, {
          status: newStatus as any,
        });
        toast({
          title: "Success",
          description: "Purchase Order status updated successfully.",
        });
        setStatusDialogOpen(false);
        setSelectedItemForStatus(null);
        setNewStatus("");
        await loadData();
      }, "Updating PO status...");
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Error",
        description: "Failed to update status.",
        variant: "destructive",
      });
    }
  };

  // Open status change dialog
  const openStatusDialog = (item: any) => {
    setSelectedItemForStatus(item);
    setNewStatus(item.status);
    setStatusDialogOpen(true);
  };

  const handlePrintPO = async (po: any) => {
    try {
      await printDocument("purchase_order", {
        ...po,
        entityName: user?.entityName || "MBG System",
        supplierName:
          suppliers.find((s) => s._id === po.supplierId)?.name ||
          "Unknown Supplier",
        items:
          po.items?.map((item: any) => {
            const product = products.find((p) => p._id === item.productId);
            return {
              ...item,
              productName: product?.name || "Unknown Product",
            };
          }) || [],
      });

      toast({
        title: "Success",
        description: "Purchase order printed successfully.",
      });
    } catch (error) {
      console.error("Error printing purchase order:", error);
      toast({
        title: "Error",
        description: "Failed to print purchase order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintGRN = async (grn: any) => {
    try {
      await printDocument("goods_receipt", {
        ...grn,
        entityName: user?.entityName || "MBG System",
        supplierName:
          suppliers.find((s) => s._id === grn.supplierId)?.name ||
          "Unknown Supplier",
        warehouseName:
          warehouses.find((w) => w._id === grn.warehouseId)?.name ||
          "Unknown Warehouse",
        poNumber:
          purchaseOrders.find((po) => po._id === grn.poId)?.poNumber || "N/A",
        items:
          grn.items?.map((item: any) => {
            const product = products.find((p) => p._id === item.productId);
            return {
              ...item,
              productName: product?.name || "Unknown Product",
            };
          }) || [],
      });
    } catch (error) {
      console.error("Error printing goods receipt note:", error);
      toast({
        title: "Error",
        description: "Failed to print goods receipt note. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewInvoice = async (po: any) => {
    try {
      // Navigate to invoice module and filter by source PO
      navigate(`/invoice?sourcePO=${po._id}`);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to view invoice.",
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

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

  // ============================================================================
  // FILTERING
  // ============================================================================

  const filteredData = () => {
    let data: any[] = [];

    switch (activeTab) {
      case "pr":
        // Supplier tidak perlu melihat PR, hanya PO yang ditujukan kepada mereka
        if (user?.entityType === "supplier") {
          data = [];
        } else {
          data = purchaseRequests;
        }
        console.log(
          "PurchaseModule: filteredData - PR tab, data length:",
          data?.length || 0
        );
        console.log("PurchaseModule: filteredData - PR data:", data);
        break;
      case "po":
        if (user?.entityType === "supplier") {
          // Supplier hanya melihat PO yang ditujukan kepada mereka
          data = purchaseOrders.filter(
            (po: any) => po.supplierId === user?.entityId
          );
        } else if (
          user?.entityType === "koperasi" &&
          user?.role === "akunting"
        ) {
          // Koperasi akunting hanya melihat PO yang dibuat oleh koperasi, bukan dari dapur
          data = purchaseOrders.filter(
            (po: any) => po.entityType === "KOPERASI"
          );
          console.log(
            "PurchaseModule: filteredData - Koperasi Akunting, showing only Koperasi POs:",
            data?.length || 0
          );
        } else {
          data = purchaseOrders;
        }
        break;
      case "grn":
        // Supplier tidak perlu melihat GRN
        if (user?.entityType === "supplier") {
          data = [];
        } else {
          data = goodsReceipts;
        }
        break;
    }

    const filtered = data.filter((item) => {
      const matchesSearch =
        item.prNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.poNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.soNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.grnNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.notes?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    console.log(
      "PurchaseModule: filteredData - Final filtered length:",
      filtered.length
    );
    console.log("PurchaseModule: filteredData - Search term:", searchTerm);
    console.log("PurchaseModule: filteredData - Status filter:", statusFilter);

    return filtered;
  };

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    loadData();
  }, []);

  // Set default tab based on user entity type
  useEffect(() => {
    if (user?.entityType === "supplier") {
      setActiveTab("po"); // Supplier langsung ke tab PO
    } else if (user?.entityType === "koperasi") {
      setActiveTab("pr");
    } else {
      setActiveTab("pr");
    }
  }, [user?.entityType]);

  // Reset status filter when tab changes
  useEffect(() => {
    setStatusFilter("all");
  }, [activeTab]);

  // When editing an existing PO and tax percent changes, recalculate
  // REMOVE THIS code that's outside any component

  // ============================================================================
  // RENDER
  // ============================================================================

  if (error) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading purchase data
          </h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button
            onClick={loadData}
            variant="outline"
            size="sm"
            disabled={loading}
          >
            {loading ? (
              <LoadingSpinner size="sm" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Purchase Management
            </CardTitle>
            <div className="flex items-center gap-2">
              {/* Supplier tidak perlu membuat PR, PO, atau GRN */}
              {user?.entityType !== "supplier" && (
                <>
                  <Button onClick={handleCreatePR} variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    New PR
                  </Button>
                  {/* Ahli gizi dapur tidak bisa membuat PO dan GRN */}
                  {!(
                    user?.role === "ahligizi" && user?.entityType === "dapur"
                  ) && (
                    <>
                      <Button
                        onClick={handleCreatePO}
                        variant="outline"
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        New PO
                      </Button>
                      <Button
                        onClick={handleCreateGRN}
                        variant="outline"
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        New GRN
                      </Button>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "pr" | "po" | "grn")}
        className="space-y-4"
      >
        <TabsList>
          {/* Supplier hanya melihat tab PO */}
          {user?.entityType !== "supplier" && (
            <TabsTrigger value="pr" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Purchase Requests
            </TabsTrigger>
          )}
          <TabsTrigger value="po" className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4" />
            {user?.entityType === "supplier"
              ? "My Purchase Orders"
              : "Purchase Orders"}
          </TabsTrigger>
          {/* Ahli gizi dapur tidak bisa melihat tab GRN */}
          {user?.entityType !== "supplier" &&
            !(user?.role === "ahligizi" && user?.entityType === "dapur") && (
              <TabsTrigger value="grn" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Goods Receipt Notes
              </TabsTrigger>
            )}
        </TabsList>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder={`Search ${activeTab.toUpperCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="w-full sm:w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    {activeTab === "pr" && (
                      <>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="submitted">Submitted</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="converted">Converted</SelectItem>
                      </>
                    )}
                    {activeTab === "po" && (
                      <>
                        <SelectItem value="draft">Draft</SelectItem>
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
                        <SelectItem value="converted_to_ap">
                          Converted to AP
                        </SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                      </>
                    )}

                    {activeTab === "grn" && (
                      <>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="converted_to_invoice">
                          Converted to Invoice
                        </SelectItem>
                        <SelectItem value="converted_to_ap">
                          Converted to AP
                        </SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Purchase Requests Table */}
        <TabsContent value="pr" className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">PR Number</th>
                      <th className="px-3 py-2 border text-left">Dapur</th>
                      <th className="px-3 py-2 border text-left">
                        Required Date
                      </th>
                      <th className="px-3 py-2 border text-left">
                        Requested By
                      </th>
                      <th className="px-3 py-2 border text-left">Items</th>
                      {/* Ahli gizi dapur dan koperasi akunting melihat Buy Price dan Total */}
                      {(user?.role === "ahligizi" && user?.entityType === "dapur") ||
                        (user?.role === "akunting" && user?.entityType === "koperasi") ? (
                        <>
                          <th className="px-3 py-2 border text-left">
                            Buy Price
                          </th>
                          <th className="px-3 py-2 border text-left">
                            Total
                          </th>
                        </>
                      ) : null}
                      <th className="px-3 py-2 border text-left">Status</th>
                      <th className="px-3 py-2 border text-left">Created</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData().map((pr) => (
                      <tr key={pr._id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 border">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-blue-400" />
                            <div className="font-medium">{pr.prNumber}</div>
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {dapurs.find((d) => d._id === pr.dapurId)?.name ||
                              "Unknown Dapur"}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {new Date(pr.requiredDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">{pr.requestedBy}</div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {pr.items?.length || 0} items
                          </div>
                        </td>
                        {/* Ahli gizi dapur dan koperasi akunting melihat Buy Price dan Total */}
                        {((user?.role === "ahligizi" && user?.entityType === "dapur") ||
                          (user?.role === "akunting" && user?.entityType === "koperasi")) && (
                          <>
                            <td className="px-3 py-2 border">
                              <div className="text-sm font-semibold text-green-600">
                                Rp{" "}
                                {pr.items
                                  ?.reduce((total: number, item: any) => {
                                    return total + (item.buyPrice || 0);
                                  }, 0)
                                  .toLocaleString() || "0"}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="text-sm font-semibold text-blue-600">
                                Rp{" "}
                                {pr.items
                                  ?.reduce((total: number, item: any) => {
                                    return (
                                      total +
                                      (item.quantity || 0) *
                                        (item.buyPrice || 0)
                                    );
                                  }, 0)
                                  .toLocaleString() || "0"}
                              </div>
                            </td>
                          </>
                        )}
                        <td className="px-3 py-2 border">
                          <Badge variant={getStatusBadgeVariant(pr.status)}>
                            {pr.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-xs text-gray-500">
                            {new Date(pr.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="flex gap-1 flex-wrap">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditItem(pr, "pr")}
                            >
                              <Edit className="mr-1 h-3 w-3" /> Edit
                            </Button>
                            {pr.status === "submitted" &&
                              user?.role !== "ahligizi" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleApprovePR(pr._id!)}
                                >
                                  <CheckCircle className="mr-1 h-3 w-3" />{" "}
                                  Approve
                                </Button>
                              )}
                            {pr.status === "draft" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleSubmitPR(pr._id!)}
                              >
                                <Send className="mr-1 h-3 w-3" /> Submit
                              </Button>
                            )}
                            {/* Tambahkan tombol Convert to PO jika status approved */}

                            {pr.status === "approved" && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={async () => {
                                  try {
                                    // Check if PR already has a supplier
                                    if (pr.supplierId) {
                                      // Show loading state
                                      toast({
                                        title: "Converting PR to PO...",
                                        description:
                                          "Please wait while we convert the purchase request to purchase order.",
                                      });

                                      // Convert PR to PO using backend service with the existing supplier
                                      const result = await convertPRtoPO(
                                        pr._id,
                                        pr.supplierId,
                                        {
                                          expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                                          paymentTerms: 'NET 30',
                                          deliveryAddress: pr.deliveryAddress || '',
                                          taxRate: 0,
                                          notes: ''
                                        }
                                      );

                                      // If koperasi akunting, update status PO to received_by_koperasi
                                      if (
                                        user?.entityType === "koperasi" &&
                                        user?.role === "akunting" &&
                                        result?.purchaseOrder?._id
                                      ) {
                                        await updatePurchaseOrder(
                                          result.purchaseOrder._id,
                                          { status: "received_by_koperasi" }
                                        );
                                      }

                                      // Refresh data
                                      await loadData();

                                      toast({
                                        title: "Success!",
                                        description: `PR ${pr.prNumber} successfully converted to PO ${result.purchaseOrder.poNumber} (Approved)`,
                                      });

                                      // Switch to PO tab to show the new PO
                                      setActiveTab("po");
                                    } else {
                                      // No supplier in PR, open the supplier selection dialog
                                      setPrToConvertId(pr._id);
                                      setSelectedSupplierId("");

                                      // Find potential suppliers from products in PR
                                      const potentialSuppliers =
                                        new Set<string>();
                                      pr.items.forEach((item) => {
                                        const product = products.find(
                                          (p) => p._id === item.productId
                                        );
                                        if (product?.supplierIds?.length > 0) {
                                          product.supplierIds.forEach((sid) =>
                                            potentialSuppliers.add(sid)
                                          );
                                        }
                                      });

                                      // If there's only one potential supplier, select it automatically
                                      if (potentialSuppliers.size === 1) {
                                        setSelectedSupplierId(
                                          Array.from(potentialSuppliers)[0]
                                        );
                                      }

                                      // Open supplier selection dialog
                                      setSupplierSelectionDialogOpen(true);
                                    }
                                  } catch (error) {
                                    console.error(
                                      "Error converting PR to PO:",
                                      error
                                    );
                                    toast({
                                      title: "Conversion failed",
                                      description:
                                        error instanceof Error
                                          ? error.message
                                          : "Failed to convert PR to PO",
                                      variant: "destructive",
                                    });
                                  }
                                }}
                              >
                                <ShoppingCart className="mr-1 h-3 w-3" />{" "}
                                Convert to PO
                              </Button>
                            )}
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteItem(pr._id!, "pr")}
                            >
                              <Trash2 className="mr-1 h-3 w-3" /> Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Purchase Orders Table for Koperasi - Shows PO from Dapur and Koperasi's own PO */}
        {user?.entityType === "koperasi" && (
          <TabsContent value="po" className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full border text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-3 py-2 border text-left">
                          PO Number
                        </th>
                        <th className="px-3 py-2 border text-left">Source</th>
                        <th className="px-3 py-2 border text-left">
                          Koperasi/Dapur
                        </th>
                        <th className="px-3 py-2 border text-left">Total</th>
                        <th className="px-3 py-2 border text-left">Status</th>
                        <th className="px-3 py-2 border text-left">Created</th>
                        <th className="px-3 py-2 border text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData().map((po) => (
                        <tr key={po._id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="h-4 w-4 text-green-400" />
                              <div className="font-medium">{po.poNumber}</div>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">
                              <Badge
                                variant={
                                  po.entityType === "DAPUR"
                                    ? "secondary"
                                    : "default"
                                }
                              >
                                {po.entityType === "DAPUR"
                                  ? "From Dapur"
                                  : "Koperasi PO"}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">
                              {po.entityType === "DAPUR"
                                ? po.entityName || "Unknown Dapur"
                                : po.entityType === "KOPERASI"
                                  ? po.entityName || "Unknown Koperasi"
                                  : suppliers.find(
                                      (s) => s._id === po.supplierId
                                    )?.name ||
                                    po.supplierName ||
                                    "Unknown Supplier"}
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">
                              Rp {po.total?.toLocaleString() || 0}
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <Badge variant={getStatusBadgeVariant(po.status)}>
                              {po.status}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-xs text-gray-500">
                              {new Date(po.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-1 flex-wrap">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditItem(po, "po")}
                              >
                                <Edit className="mr-1 h-3 w-3" /> Edit
                              </Button>

                              {/* Print button */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePrintPO(po)}
                                title="Print Purchase Order"
                              >
                                <Printer className="mr-1 h-3 w-3" /> Print
                              </Button>

                              {/* Status Change button */}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openStatusDialog(po)}
                              >
                                <Settings className="mr-1 h-3 w-3" /> Status
                              </Button>

                              {/* Generate Invoice button for PO from Dapur */}
                              {user?.role === "akunting" &&
                                po.entityType === "DAPUR" && // PO from dapur
                                po.status === "received_by_koperasi" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await generateInvoiceFromPO(po._id);
                                        toast({
                                          title: "Success",
                                          description:
                                            "Invoice generated from PO (Dapur).",
                                        });
                                        loadData();
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to generate invoice.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Generate Invoice (SO)
                                  </Button>
                                )}

                              {/* Generate Invoice button for Koperasi's own PO (status: received_by_koperasi) */}
                              {user?.role === "akunting" &&
                                po.entityType === "KOPERASI" &&
                                po.status === "received_by_koperasi" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await generateInvoiceFromPO(po._id);
                                        toast({
                                          title: "Success",
                                          description:
                                            "Invoice generated from PO (Koperasi).",
                                        });
                                        loadData();
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to generate invoice.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Generate Invoice
                                  </Button>
                                )}

                              {/* Confirm PO button for Supplier */}
                              {user?.entityType === "supplier" &&
                                po.supplierId === user.entityId &&
                                ["draft", "approved", "sent"].includes(
                                  po.status
                                ) && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await receiveBySupplier(po._id);
                                        toast({
                                          title: "Success",
                                          description:
                                            "PO confirmed by supplier.",
                                        });
                                        loadData();
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to confirm PO.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Confirm PO
                                  </Button>
                                )}

                              {/* View Invoice button for Supplier */}
                              {user?.entityType === "supplier" &&
                                po.supplierId === user.entityId &&
                                po.status === "converted_to_invoice" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewInvoice(po)}
                                  >
                                    <FileText className="mr-1 h-3 w-3" /> View
                                    Invoice
                                  </Button>
                                )}

                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteItem(po._id!, "po")}
                              >
                                <Trash2 className="mr-1 h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Purchase Orders Table for Non-Koperasi */}
        {user?.entityType !== "koperasi" && (
          <TabsContent value="po" className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="overflow-x-auto">
                  <table className="min-w-full border text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="px-3 py-2 border text-left">
                          PO Number
                        </th>
                        <th className="px-3 py-2 border text-left">Dapur</th>
                        {/* Dapur akunting melihat Buy Price dan Total */}
                        {user?.role === "akunting" &&
                          user?.entityType === "dapur" && (
                            <>
                              <th className="px-3 py-2 border text-left">
                                Buy Price
                              </th>
                              <th className="px-3 py-2 border text-left">
                                Total
                              </th>
                            </>
                          )}
                        <th className="px-3 py-2 border text-left">Status</th>
                        <th className="px-3 py-2 border text-left">Created</th>
                        <th className="px-3 py-2 border text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredData().map((po) => (
                        <tr key={po._id} className="hover:bg-gray-50">
                          <td className="px-3 py-2 border">
                            <div className="flex items-center gap-2">
                              <ShoppingCart className="h-4 w-4 text-green-400" />
                              <div className="font-medium">{po.poNumber}</div>
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-sm">
                              {dapurs.find((d) => d._id === po.entityId)
                                ?.name ||
                                po.entityName ||
                                "Unknown Dapur"}
                            </div>
                          </td>
                          {/* Dapur akunting melihat Buy Price dan Total */}
                          {user?.role === "akunting" &&
                            user?.entityType === "dapur" && (
                              <>
                                <td className="px-3 py-2 border">
                                  <div className="text-sm font-semibold text-green-600">
                                    Rp{" "}
                                    {po.items
                                      ?.reduce((total: number, item: any) => {
                                        return total + (item.unitPrice || 0);
                                      }, 0)
                                      .toLocaleString() || "0"}
                                  </div>
                                </td>
                                <td className="px-3 py-2 border">
                                  <div className="text-sm font-semibold text-blue-600">
                                    Rp {po.total?.toLocaleString() || 0}
                                  </div>
                                </td>
                              </>
                            )}
                          <td className="px-3 py-2 border">
                            <Badge variant={getStatusBadgeVariant(po.status)}>
                              {po.status}
                            </Badge>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="text-xs text-gray-500">
                              {new Date(po.createdAt).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-3 py-2 border">
                            <div className="flex gap-1 flex-wrap">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleEditItem(po, "po")}
                              >
                                <Edit className="mr-1 h-3 w-3" /> Edit
                              </Button>

                              {/* Status Change button for Dapur Akunting */}
                              {user?.role === "akunting" &&
                                user?.entityType === "dapur" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openStatusDialog(po)}
                                  >
                                    <Settings className="mr-1 h-3 w-3" /> Status
                                  </Button>
                                )}
                              {/* Approve & Send to Koperasi button for Dapur Akunting */}
                              {user?.role === "akunting" &&
                                user?.entityType === "dapur" &&
                                po.status === "draft" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        // Get koperasi entityId from PO targetEntityId or find from dapurs
                                        let koperasiEntityId =
                                          po.targetEntityId;
                                        if (!koperasiEntityId) {
                                          // Find koperasi entityId from dapur's koperasiId
                                          const userDapur = dapurs.find(
                                            (d) => d._id === po.entityId
                                          );
                                          if (userDapur?.koperasiId) {
                                            koperasiEntityId =
                                              userDapur.koperasiId;
                                          } else {
                                            // Fallback to first available koperasi
                                            const firstKoperasi = dapurs.find(
                                              (d) => d.entityType === "koperasi"
                                            );
                                            koperasiEntityId =
                                              firstKoperasi?._id ||
                                              "686235a899d4ce4bde701ee3";
                                          }
                                        }

                                        await approveAndSendToKoperasi(
                                          po._id,
                                          koperasiEntityId
                                        );
                                        toast({
                                          title: "Success",
                                          description:
                                            "PO approved and sent to Koperasi, SO created automatically.",
                                        });
                                        loadData(); // refresh list
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to approve and send PO to Koperasi.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Approve & Send to Koperasi
                                  </Button>
                                )}

                              {/* Send to Koperasi button for Dapur Akunting */}
                              {user?.role === "akunting" &&
                                user?.entityType === "dapur" &&
                                po.status === "approved" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        // Get koperasi entityId from PO targetEntityId or find from dapurs
                                        let koperasiEntityId =
                                          po.targetEntityId;
                                        if (!koperasiEntityId) {
                                          // Find koperasi entityId from dapur's koperasiId
                                          const userDapur = dapurs.find(
                                            (d) => d._id === po.entityId
                                          );
                                          if (userDapur?.koperasiId) {
                                            koperasiEntityId =
                                              userDapur.koperasiId;
                                          } else {
                                            // Fallback to first available koperasi
                                            const firstKoperasi = dapurs.find(
                                              (d) => d.entityType === "koperasi"
                                            );
                                            koperasiEntityId =
                                              firstKoperasi?._id ||
                                              "686235a899d4ce4bde701ee3";
                                          }
                                        }

                                        await sendToKoperasi(
                                          po._id,
                                          koperasiEntityId
                                        );
                                        toast({
                                          title: "Success",
                                          description:
                                            "PO sent to Koperasi, SO created, and ready for invoice generation.",
                                        });
                                        loadData(); // refresh list
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to send PO to Koperasi.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Send to Koperasi & Create SO
                                  </Button>
                                )}

                              {/* Mark as Received button for Dapur Akunting */}
                              {user?.role === "akunting" &&
                                user?.entityType === "dapur" &&
                                po.status === "sent_to_koperasi" && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await markPOAsReceived(po._id);
                                        toast({
                                          title: "Success",
                                          description:
                                            "PO marked as received successfully.",
                                        });
                                        loadData(); // refresh list
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to mark PO as received.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    <CheckCircle className="mr-1 h-3 w-3" />
                                    Mark as Received
                                  </Button>
                                )}

                              {/* Confirm PO button for Supplier */}
                              {user?.entityType === "supplier" &&
                                po.supplierId === user.entityId &&
                                ["draft", "approved", "sent"].includes(
                                  po.status
                                ) && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        await receiveBySupplier(po._id);
                                        toast({
                                          title: "Success",
                                          description:
                                            "PO confirmed by supplier.",
                                        });
                                        loadData();
                                      } catch (err: any) {
                                        toast({
                                          title: "Error",
                                          description:
                                            err.message ||
                                            "Failed to confirm PO.",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    Confirm PO
                                  </Button>
                                )}

                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteItem(po._id!, "po")}
                              >
                                <Trash2 className="mr-1 h-3 w-3" /> Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Goods Receipt Notes Table - Role-based */}
        <TabsContent value="grn" className="space-y-4">
          {/* GRN Header with Create Buttons */}

          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">GRN Number</th>
                      <th className="px-3 py-2 border text-left">Source</th>
                      <th className="px-3 py-2 border text-left">
                        PO Reference
                      </th>
                      <th className="px-3 py-2 border text-left">
                        Receipt Date
                      </th>
                      <th className="px-3 py-2 border text-left">Warehouse</th>
                      <th className="px-3 py-2 border text-left">Items</th>
                      <th className="px-3 py-2 border text-left">Status</th>
                      <th className="px-3 py-2 border text-left">Created</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData().map((grn) => (
                      <tr key={grn._id} className="hover:bg-gray-50">
                        <td className="px-3 py-2 border">
                          <div className="flex items-center gap-2">
                            <Package className="h-4 w-4 text-purple-400" />
                            <div className="font-medium">{grn.grnNumber}</div>
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            <Badge
                              variant={
                                grn.entityType === "DAPUR"
                                  ? "secondary"
                                  : "default"
                              }
                            >
                              {grn.entityType === "SUPPLIER"
                                ? "For Supplier"
                                : grn.entityType === "DAPUR"
                                  ? "From Dapur"
                                  : "Koperasi GRN"}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {purchaseOrders.find((po) => po._id === grn.poId)
                              ?.poNumber || "N/A"}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {new Date(grn.receiptDate).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {warehouses.find((w) => w._id === grn.warehouseId)
                              ?.name || "Unknown Warehouse"}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {grn.items?.length || 0} items
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <Badge variant={getStatusBadgeVariant(grn.status)}>
                            {grn.status}
                          </Badge>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="text-xs text-gray-500">
                            {new Date(grn.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-3 py-2 border">
                          <div className="flex gap-1 flex-wrap">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditItem(grn, "grn")}
                            >
                              <Edit className="mr-1 h-3 w-3" /> Edit
                            </Button>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePrintGRN(grn)}
                            >
                              <Printer className="mr-1 h-3 w-3" /> Print
                            </Button>

                            {/* Generate Invoice button for GRN from Dapur (Koperasi Akunting) */}
                            {user?.role === "akunting" &&
                              user?.entityType === "koperasi" &&
                              grn.entityType === "DAPUR" && // GRN from dapur
                              grn.status === "completed" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    try {
                                      await generateInvoiceFromGRN(grn._id);
                                      toast({
                                        title: "Success",
                                        description:
                                          "Invoice generated from GRN (Dapur).",
                                      });
                                      loadData();
                                    } catch (err: any) {
                                      toast({
                                        title: "Error",
                                        description:
                                          err.message ||
                                          "Failed to generate invoice.",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  Generate Invoice (GRN)
                                </Button>
                              )}

                            {/* Generate AP button for GRN from Koperasi (Koperasi Akunting) */}
                            {user?.role === "akunting" &&
                              user?.entityType === "koperasi" &&
                              grn.entityType === "KOPERASI" && // Koperasi's own GRN
                              grn.status === "completed" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    try {
                                      await generateAPFromGRN(grn._id);
                                      toast({
                                        title: "Success",
                                        description:
                                          "AP generated from GRN (Supplier).",
                                      });
                                      loadData();
                                    } catch (err: any) {
                                      toast({
                                        title: "Error",
                                        description:
                                          err.message ||
                                          "Failed to generate AP.",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  Generate AP (GRN)
                                </Button>
                              )}

                            {/* Generate AP button for GRN from Supplier (Koperasi Akunting) */}
                            {user?.role === "akunting" &&
                              user?.entityType === "koperasi" &&
                              grn.entityId && // GRN for supplier
                              grn.entityType === "SUPPLIER" &&
                              grn.status === "completed" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={async () => {
                                    try {
                                      await generateAPFromGRNForSupplier(
                                        grn._id
                                      );
                                      toast({
                                        title: "Success",
                                        description:
                                          "AP generated from GRN for supplier.",
                                      });
                                      loadData();
                                    } catch (err: any) {
                                      toast({
                                        title: "Error",
                                        description:
                                          err.message ||
                                          "Failed to generate AP.",
                                        variant: "destructive",
                                      });
                                    }
                                  }}
                                >
                                  Generate AP (Supplier)
                                </Button>
                              )}

                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteItem(grn._id!, "grn")}
                            >
                              <Trash2 className="mr-1 h-3 w-3" /> Delete
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Empty State */}
      {filteredData().length === 0 && (
        <Card className="text-center py-8">
          <CardContent>
            {activeTab === "pr" && (
              <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            )}
            {activeTab === "po" && (
              <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            )}

            {activeTab === "grn" && (
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            )}
            <h3 className="text-lg font-semibold mb-2">
              No {activeTab.toUpperCase()} found
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter
                ? "Try adjusting your search or filter criteria."
                : `Get started by creating your first ${activeTab.toUpperCase()}.`}
            </p>
            {!searchTerm && !statusFilter && (
              <div className="flex items-center justify-center gap-2">
                {activeTab === "pr" && (
                  <Button onClick={handleCreatePR}>
                    Create Purchase Request
                  </Button>
                )}
                {activeTab === "po" && (
                  <Button onClick={handleCreatePO}>
                    Create Purchase Order
                  </Button>
                )}

                {activeTab === "grn" && (
                  <Button onClick={handleCreateGRN}>
                    Create Goods Receipt Note
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem
                ? `Edit ${formType.toUpperCase()}`
                : `Create New ${formType.toUpperCase()}`}
            </DialogTitle>
            <DialogDescription>
              {editingItem
                ? `Update the ${formType.toUpperCase()} information below.`
                : `Fill in the ${formType.toUpperCase()} information below.`}
            </DialogDescription>
          </DialogHeader>

          {formType === "pr" && (
            <PurchaseRequestForm
              item={editingItem}
              products={products}
              dapurs={dapurs}
              suppliers={suppliers}
              onSubmit={handleSubmitForm}
              onClose={() => setIsFormOpen(false)}
            />
          )}

          {formType === "po" && (
            <PurchaseOrderForm
              item={editingItem}
              convertFromPRData={convertFromPRData}
              products={products}
              suppliers={suppliers}
              dapurs={dapurs}
              koperasis={koperasis}
              purchaseRequests={purchaseRequests}
              onSubmit={async (data) => {
                await handleSubmitForm(data);
                setConvertFromPRData(null); // Reset after create
              }}
              onClose={() => {
                setIsFormOpen(false);
                setConvertFromPRData(null);
              }}
            />
          )}

          {formType === "grn" && (
            <GoodsReceiptForm
              item={editingItem}
              purchaseOrders={purchaseOrders}
              suppliers={suppliers}
              warehouses={warehouses}
              products={products}
              goodsReceipts={goodsReceipts}
              dapurs={dapurs}
              onSubmit={handleSubmitForm}
              onClose={() => setIsFormOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Status Change Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Change Purchase Order Status</DialogTitle>
            <DialogDescription>
              Update the status of Purchase Order:{" "}
              {selectedItemForStatus?.poNumber}
            </DialogDescription>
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
                  {/* <SelectItem value="converted_to_ap">Converted to AP</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem> */}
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

      {/* PR to PO Conversion Dialog */}
      <Dialog
        open={supplierSelectionDialogOpen}
        onOpenChange={setSupplierSelectionDialogOpen}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Convert Purchase Request to Purchase Order</DialogTitle>
            <DialogDescription>
              Configure the purchase order details before conversion.
            </DialogDescription>
          </DialogHeader>

          <div className="py-4 space-y-6">
            {/* Main Information Grid */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Order Date *</Label>
                <Input
                  type="date"
                  value={conversionData.orderDate || new Date().toISOString().split('T')[0]}
                  onChange={(e) => setConversionData({
                    ...conversionData,
                    orderDate: e.target.value
                  })}
                  required
                />
              </div>
              <div>
                <Label>Expected Delivery Date *</Label>
                <Input
                  type="date"
                  value={conversionData.expectedDate || ''}
                  onChange={(e) => setConversionData({
                    ...conversionData,
                    expectedDate: e.target.value
                  })}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>
              <div>
                <Label>Supplier *</Label>
                <Select
                  value={selectedSupplierId}
                  onValueChange={setSelectedSupplierId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((supplier) => (
                      <SelectItem key={supplier._id} value={supplier._id}>
                        {supplier.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Payment Terms</Label>
                <Select
                  value={conversionData.paymentTerms || 'NET 30'}
                  onValueChange={(value) => setConversionData({
                    ...conversionData,
                    paymentTerms: value
                  })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select payment terms" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NET 30">NET 30</SelectItem>
                    <SelectItem value="NET 15">NET 15</SelectItem>
                    <SelectItem value="NET 7">NET 7</SelectItem>
                    <SelectItem value="CASH">CASH</SelectItem>
                    <SelectItem value="COD">COD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Tax Rate (%)</Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  placeholder="0.00"
                  value={conversionData.taxRate || '0'}
                  onChange={(e) => setConversionData({
                    ...conversionData,
                    taxRate: e.target.value
                  })}
                />
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <Label>Delivery Address</Label>
              <Textarea
                placeholder="Enter delivery address"
                value={conversionData.deliveryAddress || ''}
                onChange={(e) => setConversionData({
                  ...conversionData,
                  deliveryAddress: e.target.value
                })}
                rows={2}
              />
            </div>

            {/* PR Items Preview */}
            {prToConvertId && (() => {
              const pr = purchaseRequests.find(p => p._id === prToConvertId);
              if (!pr) return null;
              
              return (
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <Label className="text-base font-semibold">Items from Purchase Request</Label>
                    <Badge variant="secondary">{pr.items?.length || 0} items</Badge>
                  </div>
                  
                  <div className="border rounded-lg overflow-hidden">
                    <div className="bg-gray-50 px-4 py-2 border-b">
                      <div className="grid grid-cols-5 gap-4 text-sm font-medium text-gray-700">
                        <div>Product</div>
                        <div>Quantity</div>
                        <div>Unit</div>
                        <div>Unit Price</div>
                        <div>Total</div>
                      </div>
                    </div>
                    
                    <div className="max-h-60 overflow-y-auto">
                      {pr.items?.map((item: any, index: number) => {
                        const product = products.find(p => p._id === item.productId);
                        const unitPrice = item.buyPrice || 0;
                        const total = (item.quantity || 0) * unitPrice;
                        
                        return (
                          <div key={index} className="px-4 py-3 border-b last:border-b-0 hover:bg-gray-50">
                            <div className="grid grid-cols-5 gap-4 text-sm">
                              <div className="font-medium">{product?.name || 'Unknown Product'}</div>
                              <div>{item.quantity || 0}</div>
                              <div>{item.unit || '-'}</div>
                              <div>Rp {unitPrice.toLocaleString()}</div>
                              <div className="font-semibold text-green-600">Rp {total.toLocaleString()}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Summary */}
            {prToConvertId && (() => {
              const pr = purchaseRequests.find(p => p._id === prToConvertId);
              if (!pr) return null;
              
              const subtotal = pr.items?.reduce((total: number, item: any) => {
                return total + ((item.quantity || 0) * (item.buyPrice || 0));
              }, 0) || 0;
              
              const taxRate = parseFloat(conversionData.taxRate || '0');
              const tax = (subtotal * taxRate) / 100;
              const total = subtotal + tax;
              
              return (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
                  <div className="grid grid-cols-4 gap-4">
                    <div>
                      <Label className="text-sm text-gray-600">Subtotal</Label>
                      <div className="text-lg font-semibold text-blue-600">
                        Rp {subtotal.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Tax ({taxRate}%)</Label>
                      <div className="text-lg font-semibold text-orange-600">
                        Rp {tax.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Total Items</Label>
                      <div className="text-xl font-bold text-blue-600">
                        {pr.items?.length || 0} items
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm text-gray-600">Total Amount</Label>
                      <div className="text-xl font-bold text-green-600">
                        Rp {total.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Notes */}
            <div>
              <Label>Notes</Label>
              <Textarea
                placeholder="Additional notes for the purchase order"
                value={conversionData.notes || ''}
                onChange={(e) => setConversionData({
                  ...conversionData,
                  notes: e.target.value
                })}
                rows={2}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPrToConvertId(null);
                setSupplierSelectionDialogOpen(false);
                setConversionData({});
              }}
            >
              Cancel
            </Button>

            <Button
              disabled={!selectedSupplierId || !conversionData.expectedDate}
              onClick={async () => {
                if (!prToConvertId || !selectedSupplierId || !conversionData.expectedDate) return;

                try {
                  // Show loading state
                  toast({
                    title: "Converting PR to PO...",
                    description:
                      "Please wait while we convert the purchase request to purchase order.",
                  });

                  // Prepare conversion data
                  const conversionPayload = {
                    supplierId: selectedSupplierId,
                    orderDate: conversionData.orderDate || new Date().toISOString().split('T')[0],
                    expectedDate: conversionData.expectedDate,
                    paymentTerms: conversionData.paymentTerms || 'NET 30',
                    deliveryAddress: conversionData.deliveryAddress || '',
                    taxRate: parseFloat(conversionData.taxRate || '0'),
                    notes: conversionData.notes || ''
                  };

                  // Convert PR to PO using backend service
                  const result = await convertPRtoPO(
                    prToConvertId,
                    selectedSupplierId,
                    conversionPayload
                  );

                  // Jika koperasi akunting, update status PO ke received_by_koperasi
                  if (
                    user?.entityType === "koperasi" &&
                    user?.role === "akunting" &&
                    result?.purchaseOrder?._id
                  ) {
                    await updatePurchaseOrder(result.purchaseOrder._id, {
                      status: "received_by_koperasi",
                    });
                  }

                  // Refresh data
                  await loadData();

                  toast({
                    title: "Success!",
                    description: `PR successfully converted to PO ${result.purchaseOrder.poNumber} (Approved)`,
                  });

                  // Switch to PO tab to show the new PO
                  setActiveTab("po");
                } catch (error) {
                  console.error("Error converting PR to PO:", error);
                  toast({
                    title: "Conversion failed",
                    description:
                      error instanceof Error
                        ? error.message
                        : "Failed to convert PR to PO",
                    variant: "destructive",
                  });
                } finally {
                  // Close dialog and reset state
                  setPrToConvertId(null);
                  setSupplierSelectionDialogOpen(false);
                  setConversionData({});
                }
              }}
            >
              Create Purchase Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ============================================================================
// FORM COMPONENTS
// ============================================================================

const PurchaseRequestForm = ({
  item,
  products,
  dapurs,
  suppliers,
  onSubmit,
  onClose,
}: any) => {
  const { user } = useAuth();

  // Debug logging
  // Determine if user is Dapur Akunting or Ahli Gizi (any dapur)
  const isDapurUser =
    (user?.role === "akunting" || user?.role === "ahligizi") &&
    user?.entityType === "dapur";

  // Determine if user is Koperasi
  const isKoperasiUser = user?.entityType === "koperasi";

  // Find the user's dapur by entityId
  const userDapur = isDapurUser
    ? dapurs.find((d: any) => d.entityId === user.entityId)
    : undefined;
  const lockedDapurId = userDapur?._id;

  // For koperasi users, get related dapurs
  const relatedDapurs = isKoperasiUser
    ? dapurs.filter((d: any) => d.koperasiId === user?.entityId)
    : [];

  const INITIAL_FORM_DATA = {
    dapurId: item?.dapurId || lockedDapurId || "",
    supplierId: item?.supplierId || "",
    requiredDate: item?.requiredDate
      ? new Date(item.requiredDate).toISOString().split("T")[0]
      : "",
    items: item?.items || [
      {
        productId: "",
        quantity: 0,
        unit: "",
        notes: "",
        // Tambahkan buyPrice untuk ahli gizi dapur dan koperasi akunting
        ...(((user?.role === "ahligizi" && user?.entityType === "dapur") ||
          (user?.role === "akunting" && user?.entityType === "koperasi")) && {
          buyPrice: 0,
        }),
      },
    ],
    notes: item?.notes || "",
    status: item?.status || "draft",
    deliveryAddress: item?.deliveryAddress || "", // Only populated when editing
  };

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  // If user is Dapur User (Akunting or Ahli Gizi) and creating new PR, lock dapurId
  useEffect(() => {
    if (!item && lockedDapurId && formData.dapurId !== lockedDapurId) {
      setFormData((prev) => ({ ...prev, dapurId: lockedDapurId }));
    }
  }, [item, lockedDapurId]);

  // If user is Koperasi and creating new PR, auto-select first related dapur
  useEffect(() => {
    if (
      !item &&
      isKoperasiUser &&
      relatedDapurs.length > 0 &&
      !formData.dapurId
    ) {
      setFormData((prev) => ({ ...prev, dapurId: relatedDapurs[0]._id }));
    }
  }, [item, isKoperasiUser, relatedDapurs, formData.dapurId]);

  // If only one dapur is available in the Select and dapurId is empty, auto-select it
  useEffect(() => {
    const availableDapurs =
      isDapurUser && !item
        ? dapurs.filter((d: any) => d._id === lockedDapurId)
        : [];
    if (availableDapurs.length === 1 && !formData.dapurId) {
      setFormData((prev) => ({ ...prev, dapurId: availableDapurs[0]._id }));
    }
  }, [item, lockedDapurId, formData.dapurId, dapurs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      requestDate: new Date(), // Tambahkan requestDate otomatis
      requiredDate: new Date(formData.requiredDate),
      deliveryAddress: formData.deliveryAddress,
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: "",
          quantity: 0,
          unit: "",
          notes: "",
          // Tambahkan buyPrice untuk ahli gizi dapur dan koperasi akunting
          ...(((user?.role === "ahligizi" && user?.entityType === "dapur") ||
            (user?.role === "akunting" && user?.entityType === "koperasi")) && {
            buyPrice: 0,
          }),
        },
      ],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };

          // Auto-fill unit when product is selected
          if (field === "productId" && value) {
            const selectedProduct = products.find((p: any) => p._id === value);
            if (selectedProduct) {
              // Auto-fill unit
              if (selectedProduct.unit) {
                updatedItem.unit = selectedProduct.unit;
              }

              // Auto-fill buyPrice untuk ahli gizi dapur dan koperasi akunting
              if (
                ((user?.role === "ahligizi" && user?.entityType === "dapur") ||
                  (user?.role === "akunting" &&
                    user?.entityType === "koperasi")) &&
                selectedProduct.unitPrice
              ) {
                updatedItem.buyPrice = selectedProduct.unitPrice;
              }
            }
          }

          return updatedItem;
        }
        return item;
      }),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {/* Only show delivery address when editing an existing PR */}
        {item && item._id && (
          <div>
            <Label>Delivery Address</Label>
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
          <Label>Dapur *</Label>
          {isDapurUser && !item && userDapur ? (
            // For dapur users, show their own dapur as disabled input
            <Input
              value={userDapur.name}
              readOnly
              disabled
              className="bg-muted"
            />
          ) : isKoperasiUser && !item && relatedDapurs.length > 0 ? (
            // For koperasi users, show related dapurs as disabled input
            <Input
              value={relatedDapurs.map((d) => d.name).join(", ")}
              readOnly
              disabled
              className="bg-muted"
              title={`Related dapurs: ${relatedDapurs.map((d) => d.name).join(", ")}`}
            />
          ) : (
            <Select
              value={formData.dapurId}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, dapurId: value }))
              }
              disabled={isDapurUser && !item}
            >
              <SelectTrigger disabled={isDapurUser && !item}>
                <SelectValue placeholder="Select dapur" />
              </SelectTrigger>
              <SelectContent>
                {(isDapurUser && !item
                  ? dapurs.filter((d: any) => d._id === lockedDapurId)
                  : isKoperasiUser && !item
                    ? relatedDapurs
                    : dapurs
                ).map((dapur: Dapur) => (
                  <SelectItem key={dapur._id} value={dapur._id || ""}>
                    {dapur.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Supplier input moved below dapur for koperasi akunting */}
        {user?.role === "akunting" && user?.entityType === "koperasi" && (
          <div>
            <Label>Supplier *</Label>
            {suppliers && suppliers.length > 0 ? (
              <Select
                value={formData.supplierId || ""}
                onValueChange={(value) => {
                  // Find supplier name
                  const supplierName =
                    suppliers.find((s) => s._id === value)?.name || "";

                  // Update all items with the new supplier
                  const updatedItems = formData.items.map((item) => ({
                    ...item,
                    supplierId: value,
                    supplierName: supplierName,
                  }));

                  setFormData((prev) => ({
                    ...prev,
                    supplierId: value,
                    items: updatedItems,
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier">
                    {formData.supplierId &&
                      suppliers.find((s) => s._id === formData.supplierId)
                        ?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((supplier) => (
                    <SelectItem key={supplier._id} value={supplier._id!}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="flex items-center gap-2">
                <div className="text-sm text-muted-foreground">
                  Loading suppliers...
                </div>
                {formData.supplierId && (
                  <div className="text-sm text-blue-600">
                    Selected:{" "}
                    {suppliers.find((s) => s._id === formData.supplierId)
                      ?.name || `Supplier ID: ${formData.supplierId}`}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div>
          <Label>Required Date *</Label>
          <Input
            type="date"
            value={formData.requiredDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, requiredDate: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Status *</Label>
          <Select
            value={formData.status}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, status: value }))
            }
            disabled={item?.status === "converted"}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Items</Label>
          <Button type="button" onClick={addItem} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>
        </div>

        <div className="space-y-3">
          {formData.items.map((formItem: any, index: number) => {
            return (
              <div
                key={index}
                className={`grid gap-2 items-end ${
                  (user?.role === "ahligizi" && user?.entityType === "dapur") ||
                  (user?.role === "akunting" && user?.entityType === "koperasi")
                    ? "grid-cols-7"
                    : "grid-cols-5"
                }`}
              >
                <div>
                  <Label>Product</Label>
                  <Select
                    value={formItem.productId || ""}
                    onValueChange={(value) =>
                      updateItem(index, "productId", value)
                    }
                    disabled={
                      item && // Only disable when editing existing PR (item prop)
                      ((user?.role === "akunting" &&
                        user?.entityType === "koperasi") ||
                        (user?.role === "ahligizi" &&
                          user?.entityType === "dapur"))
                    }
                  >
                    <SelectTrigger
                      className={
                        item && // Only apply muted styling when editing existing PR (item prop)
                        ((user?.role === "akunting" &&
                          user?.entityType === "koperasi") ||
                          (user?.role === "ahligizi" &&
                            user?.entityType === "dapur"))
                          ? "bg-muted"
                          : ""
                      }
                    >
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product: any) => (
                        <SelectItem key={product._id} value={product._id || ""}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    value={formItem.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", parseFloat(e.target.value))
                    }
                  />
                </div>

                <div>
                  <Label>Unit</Label>
                  <Input
                    value={formItem.unit}
                    onChange={(e) => updateItem(index, "unit", e.target.value)}
                    disabled={
                      item && // If editing existing PR (item prop)
                      ((user?.role === "akunting" &&
                        user?.entityType === "koperasi") ||
                        (user?.role === "ahligizi" &&
                          user?.entityType === "dapur"))
                    }
                    className={
                      item && // If editing existing PR (item prop)
                      ((user?.role === "akunting" &&
                        user?.entityType === "koperasi") ||
                        (user?.role === "ahligizi" &&
                          user?.entityType === "dapur"))
                        ? "bg-muted"
                        : ""
                    }
                  />
                </div>

                {/* Ahli gizi dapur dan koperasi akunting melihat Buy Price dan Total */}
                {/* Buy Price and Total fields for all users - disabled but visible */}
                <div>
                  <Label>Buy Price</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formItem.buyPrice || 0}
                    onChange={(e) =>
                      updateItem(
                        index,
                        "buyPrice",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    placeholder="0"
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div>
                  <Label>Total</Label>
                  <Input
                    type="number"
                    value={(
                      (formItem.quantity || 0) * (formItem.buyPrice || 0)
                    ).toFixed(2)}
                    readOnly
                    className="bg-muted"
                    placeholder="0"
                  />
                </div>

                <div>
                  <Label>Notes</Label>
                  <Input
                    value={formItem.notes}
                    onChange={(e) => updateItem(index, "notes", e.target.value)}
                  />
                </div>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => removeItem(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <Label>Notes</Label>
        <Input
          value={formData.notes}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, notes: e.target.value }))
          }
        />
      </div>

      {/* Summary untuk semua user, always recalculate and show */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Summary</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label className="text-sm text-gray-600">Total Buy Price</Label>
            <div className="text-lg font-semibold text-green-600">
              Rp{" "}
              {formData.items
                .reduce((total: number, item: any) => {
                  return total + (item.buyPrice || 0);
                }, 0)
                .toLocaleString()}
            </div>
          </div>
          <div>
            <Label className="text-sm text-gray-600">Total Items</Label>
            <div className="text-xl font-bold text-blue-600">
              {
                formData.items.filter((formItem: any) => formItem.productId)
                  .length
              }{" "}
              items
            </div>
          </div>
          <div>
            <Label className="text-sm text-gray-600">Total Amount</Label>
            <div className="text-xl font-bold text-green-600">
              Rp{" "}
              {formData.items
                .reduce((total: number, item: any) => {
                  return total + (item.quantity || 0) * (item.buyPrice || 0);
                }, 0)
                .toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Purchase Request
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const PurchaseOrderForm = ({
  item,
  convertFromPRData,
  products,
  suppliers,
  dapurs,
  koperasis,
  purchaseRequests,
  onSubmit,
  onClose,
}: any) => {
  const { user } = useAuth();
  // Helper function to get supplier names for a product

  const { toast } = useToast();

  // Debug logging

  if (products && products.length > 0) {
    console.log("PurchaseOrderForm: First product structure:", {
      id: products[0]._id,
      name: products[0].name,
      category: products[0].category,
    });
  }
  if (item?.items && item.items.length > 0) {
    console.log("PurchaseOrderForm: First item structure:", {
      productId: item.items[0].productId,
      productName: item.items[0].productName,
      quantity: item.items[0].quantity,
      unit: item.items[0].unit,
    });

    // Log semua items untuk debugging
    item.items.forEach((item, index) => {
      console.log(`PurchaseOrderForm: Item ${index}:`, {
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unit: item.unit,
      });
    });
  }

  // Check if user is from dapur (akunting or ahligizi)
  const isDapurUser =
    (user?.role === "akunting" || user?.role === "ahligizi") &&
    user?.entityType === "dapur";

  // Check if user is from koperasi
  const isKoperasiUser = user?.entityType === "koperasi";

  const INITIAL_FORM_DATA = {
    supplierId: "",
    orderDate: "",
    expectedDate: "",
    items: (() => {
      if (convertFromPRData?.items) {
        // Process convertFromPRData items to include supplier data
        return convertFromPRData.items.map((item: any) => {
          const baseItem = {
            productId: item.productId,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: 0,
            totalPrice: 0,
            receivedQuantity: 0,
          };

          // Add supplier data from product
          const product = products.find((p: any) => p._id === item.productId);
          if (
            product &&
            product.supplierIds &&
            product.supplierIds.length > 0
          ) {
            return {
              ...baseItem,
              supplierId: product.supplierIds[0],
              supplierName:
                product.supplierNames?.[0] ||
                `Supplier ${product.supplierIds[0].substring(0, 8)}...`,
            };
          }

          return baseItem;
        });
      }
      return [
        {
          productId: "",
          quantity: 0,
          unit: "",
          unitPrice: 0,
          totalPrice: 0,
          receivedQuantity: 0,
        },
      ];
    })(),
    paymentTerms: "NET 30",
    deliveryAddress: "",
    createdFromPRId: convertFromPRData?.createdFromPRId || "",
    taxPercent: "",
    storedSubtotal: 0,
    storedTax: 0,
    storedTotal: 0,
  };

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  // Update formData when products or convertFromPRData changes
  useEffect(() => {
    if (convertFromPRData?.items && products.length > 0) {
      const processedItems = convertFromPRData.items.map((item: any) => {
        const baseItem = {
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: 0,
          totalPrice: 0,
          receivedQuantity: 0,
        };

        // Add supplier data from product
        const product = products.find((p: any) => p._id === item.productId);
        if (product && product.supplierIds && product.supplierIds.length > 0) {
          const supplierId = product.supplierIds[0];

          // Try to get supplier name from multiple sources
          let supplierName = "";

          // First, try from product's supplierNames
          if (product.supplierNames && product.supplierNames.length > 0) {
            supplierName = product.supplierNames[0];
          }

          // If not found, try to find from suppliers array
          if (!supplierName && suppliers && suppliers.length > 0) {
            const supplier = suppliers.find((s: any) => s._id === supplierId);
            if (supplier) {
              supplierName = supplier.name;
            }
          }

          // Fallback to supplier ID if name not found
          if (!supplierName) {
            supplierName = `Supplier ${supplierId.substring(0, 8)}...`;
          }

          return {
            ...baseItem,
            supplierId: supplierId,
            supplierName: supplierName,
          };
        }

        return baseItem;
      });

      setFormData((prev) => ({
        ...prev,
        items: processedItems,
        createdFromPRId: convertFromPRData.createdFromPRId || "",
      }));

      console.log(
        "PurchaseOrderForm: ConvertFromPRData - Processed items with supplier data:",
        {
          convertFromPRDataItems: convertFromPRData.items,
          processedItems: processedItems,
          products: products.map((p: any) => ({
            id: p._id,
            name: p.name,
            supplierIds: p.supplierIds,
            supplierNames: p.supplierNames,
          })),
        }
      );
    }
  }, [convertFromPRData, products]);

  // Auto-populate form with PR items when createdFromPRId is present
  useEffect(() => {
    if (item?.createdFromPRId) {
      handlePRChange(item.createdFromPRId);
    }
  }, [item?.createdFromPRId]);

  const handlePRChange = (prId: string) => {
    const pr = purchaseRequests.find((p) => p._id === prId);
    if (pr) {
      // Process PR items to include supplier data from products
      const processedItems = pr.items.map((item) => {
        const baseItem = {
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: isDapurUser ? 0 : 0,
          totalPrice: isDapurUser ? 0 : 0,
        };

        // Add supplier data from product
        const product = products.find((p: any) => p._id === item.productId);
        if (product && product.supplierIds && product.supplierIds.length > 0) {
          const supplierId = product.supplierIds[0];

          // Try to get supplier name from multiple sources
          let supplierName = "";

          // First, try from product's supplierNames
          if (product.supplierNames && product.supplierNames.length > 0) {
            supplierName = product.supplierNames[0];
          }

          // If not found, try to find from suppliers array
          if (!supplierName && suppliers && suppliers.length > 0) {
            const supplier = suppliers.find((s: any) => s._id === supplierId);
            if (supplier) {
              supplierName = supplier.name;
            }
          }

          // Fallback to supplier ID if name not found
          if (!supplierName) {
            supplierName = `Supplier ${supplierId.substring(0, 8)}...`;
          }

          return {
            ...baseItem,
            supplierId: supplierId,
            supplierName: supplierName,
          };
        }

        return baseItem;
      });

      setFormData((prev) => ({
        ...prev,
        createdFromPRId: prId,
        items: processedItems,
      }));

      console.log(
        "PurchaseOrderForm: PR Change - Processed items with supplier data:",
        {
          prItems: pr.items,
          processedItems: processedItems,
          products: products.map((p: any) => ({
            id: p._id,
            name: p.name,
            supplierIds: p.supplierIds,
            supplierNames: p.supplierNames,
          })),
        }
      );
    }
  };

  // Inside the PurchaseOrderForm component, update the useEffect that loads the item data:
  useEffect(() => {
    if (item && suppliers && suppliers.length > 0) {
      let inferredTaxPercent = "";
      if (item.subtotal && item.tax && item.subtotal > 0) {
        // Calculate the tax percent from the actual values (round to 2 decimal places)
        const calculatedPercent = (item.tax / item.subtotal) * 100;
        inferredTaxPercent = calculatedPercent.toFixed(2);

        console.log("PurchaseOrderForm: Inferred tax percent:", {
          subtotal: item.subtotal,
          tax: item.tax,
          calculatedPercent: calculatedPercent,
          inferredTaxPercent: inferredTaxPercent,
        });
      }

      // Get supplier name from the top-level supplierId
      const supplierName =
        suppliers.find((s) => s._id === item.supplierId)?.name || "";

      console.log("PurchaseOrderForm: Edit PO supplier data:", {
        supplierId: item.supplierId,
        supplierName: supplierName,
        supplierFound: !!suppliers.find((s) => s._id === item.supplierId),
      });

      // Process items to ensure supplier data is preserved
      const processedItems = (item.items || []).map((poItem: any) => {
        // For existing items, add the PO's supplierId to each item if it doesn't have one
        if (!poItem.supplierId && item.supplierId) {
          return {
            ...poItem,
            supplierId: item.supplierId,
            supplierName: supplierName,
          };
        }
        // If item doesn't have supplierId, try to get it from the product
        if (!poItem.supplierId && poItem.productId) {
          const product = products.find((p: any) => p._id === poItem.productId);
          if (
            product &&
            product.supplierIds &&
            product.supplierIds.length > 0
          ) {
            return {
              ...poItem,
              supplierId: product.supplierIds[0],
              supplierName:
                suppliers.find((s) => s._id === product.supplierIds[0])?.name ||
                "",
            };
          }
        }
        return poItem;
      });

      setFormData({
        supplierId: item.supplierId || "",
        orderDate: item.orderDate
          ? new Date(item.orderDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        expectedDate: item.expectedDate
          ? new Date(item.expectedDate).toISOString().split("T")[0]
          : "",
        items:
          processedItems.length > 0
            ? processedItems
            : [
                {
                  productId: "",
                  quantity: 0,
                  unit: "",
                  unitPrice: 0,
                  totalPrice: 0,
                  receivedQuantity: 0,
                },
              ],
        paymentTerms: item.paymentTerms || "NET 30",
        deliveryAddress: item.deliveryAddress || "",
        createdFromPRId: item.createdFromPRId || "",
        taxPercent:
          item.taxPercent !== undefined && item.taxPercent !== null
            ? item.taxPercent.toString()
            : inferredTaxPercent || "0",

        // Add these lines to store the database values
        storedSubtotal: item.subtotal || 0,
        storedTax: item.tax || 0,
        storedTotal: item.total || 0,
      });
    }
  }, [item, products, suppliers, dapurs]);

  useEffect(() => {
    console.log("PurchaseOrderForm Debug State:", {
      hasItem: !!item,
      itemSupplierId: item?.supplierId,
      suppliersCount: suppliers?.length || 0,
      formDataSupplierId: formData.supplierId,
      supplierFound: suppliers?.find((s) => s._id === formData.supplierId),
      allSuppliers: suppliers?.map((s) => ({ id: s._id, name: s.name })),
    });
  }, [item, suppliers, formData.supplierId]);

  const calculateTotals = () => {
    const subtotal = formData.items.reduce(
      (sum, formItem) => sum + (formItem.totalPrice || 0),
      0
    );
    const taxPercent = parseFloat(formData.taxPercent) || 0;
    const tax = (subtotal * taxPercent) / 100;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Different validation for dapur vs non-dapur users
    if (!isDapurUser) {
      // Full validation for non-dapur users (removed supplier requirement)
      // Supplier selection is now optional and can be done later
      if (!formData.items || formData.items.length === 0) {
        toast({
          title: "Error",
          description: "Minimal 1 item harus diisi.",
          variant: "destructive",
        });
        return;
      }
      for (let i = 0; i < formData.items.length; i++) {
        const formItem = formData.items[i];
        if (
          !formItem.productId ||
          !formItem.unit ||
          !formItem.quantity ||
          formItem.quantity <= 0
        ) {
          toast({
            title: "Error",
            description: `Item ke-${i + 1} belum lengkap (produk, unit, quantity).`,
            variant: "destructive",
          });
          return;
        }
      }
      const { subtotal, tax, total } = calculateTotals();

      // Determine supplier from items (use the most common supplier or first supplier)
      let poSupplierId = "";
      let poSupplierName = "";

      if (formData.items && formData.items.length > 0) {
        // Count supplier occurrences
        const supplierCounts: { [key: string]: number } = {};
        const supplierNames: { [key: string]: string } = {};

        formData.items.forEach((item: any) => {
          if (item.supplierId) {
            supplierCounts[item.supplierId] =
              (supplierCounts[item.supplierId] || 0) + 1;
            supplierNames[item.supplierId] =
              item.supplierName ||
              `Supplier ${item.supplierId.substring(0, 8)}...`;
          }
        });

        // Find the most common supplier
        const mostCommonSupplier = Object.keys(supplierCounts).reduce(
          (a, b) => (supplierCounts[a] > supplierCounts[b] ? a : b),
          ""
        );

        if (mostCommonSupplier) {
          poSupplierId = mostCommonSupplier;
          poSupplierName = supplierNames[mostCommonSupplier];

          console.log("PurchaseOrderForm: Determined PO supplier:", {
            supplierId: poSupplierId,
            supplierName: poSupplierName,
            supplierCounts,
            totalItems: formData.items.length,
          });
        }
      }

      onSubmit({
        ...formData,
        expectedDate: new Date(formData.expectedDate),
        taxPercent: parseFloat(formData.taxPercent) || 0,
        // Set supplier from items (most common supplier)
        supplierId: poSupplierId,
        supplierName: poSupplierName,
        paymentTerms: formData.paymentTerms || "NET 30",
        deliveryAddress: formData.deliveryAddress || "",
        subtotal,
        tax,
        total,
      });
    } else {
      // Simplified validation for dapur users
      if (!formData.orderDate) {
        toast({
          title: "Error",
          description: "Order date harus diisi.",
          variant: "destructive",
        });
        return;
      }
      if (!formData.expectedDate) {
        toast({
          title: "Error",
          description: "Delivery date harus diisi.",
          variant: "destructive",
        });
        return;
      }
      if (!formData.items || formData.items.length === 0) {
        toast({
          title: "Error",
          description: "Minimal 1 item harus diisi.",
          variant: "destructive",
        });
        return;
      }
      for (let i = 0; i < formData.items.length; i++) {
        const formItem = formData.items[i];
        if (
          !formItem.productId ||
          !formItem.unit ||
          !formItem.quantity ||
          formItem.quantity <= 0
        ) {
          toast({
            title: "Error",
            description: `Item ke-${i + 1} belum lengkap (produk, unit, quantity).`,
            variant: "destructive",
          });
          return;
        }
      }
      onSubmit({
        ...formData,
        orderDate: new Date(formData.orderDate),
        expectedDate: new Date(formData.expectedDate),
        // Set default values for dapur
        supplierId: "",
        paymentTerms: "NET 30",
        deliveryAddress: "",
        taxPercent: "0",
        subtotal: 0,
        tax: 0,
        total: 0,
      });
    }
  };

  // Inside the PurchaseOrderForm component, add this useEffect
  useEffect(() => {
    // When editing an existing PO and tax percent changes, recalculate
    if (item && formData.taxPercent) {
      const taxPercent = parseFloat(formData.taxPercent) || 0;
      const subtotal = formData.storedSubtotal || 0;
      const tax = (subtotal * taxPercent) / 100; // Fixed division by 100, not 0
      const total = subtotal + tax;

      setFormData((prev) => ({
        ...prev,
        storedTax: tax,
        storedTotal: total,
      }));
    }
  }, [item, formData.taxPercent]);

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: "",
          quantity: 0,
          unit: "",
          unitPrice: isDapurUser ? 0 : 0,
          totalPrice: isDapurUser ? 0 : 0,
          receivedQuantity: 0,
        },
      ],
    }));
  };

  const removeItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((formItem, i) => {
        if (i === index) {
          const updatedItem = { ...formItem, [field]: value };

          // Auto-fill unit and supplier when product is selected
          if (field === "productId" && value) {
            const selectedProduct = products.find((p: any) => p._id === value);
            if (selectedProduct && selectedProduct.unit) {
              updatedItem.unit = selectedProduct.unit;
            }
          }

          return updatedItem;
        }
        return formItem;
      }),
    }));
  };

  const { subtotal, tax, total } = calculateTotals();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Order Date *</Label>
          <Input
            type="date"
            value={formData.orderDate}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                orderDate: e.target.value,
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Delivery Date *</Label>
          <Input
            type="date"
            value={formData.expectedDate}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                expectedDate: e.target.value,
              }))
            }
            required
          />
        </div>
        {/* Only show delivery address when editing an existing PO */}
        {item && item._id && (
          <div>
            <Label>Delivery Address</Label>
            <Input
              value={formData.deliveryAddress}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  deliveryAddress: e.target.value,
                }))
              }
            />
          </div>
        )}
      </div>

      <div>
        <Label>Tax Percent</Label>
        <Input
          type="number"
          step="0.01"
          value={formData.taxPercent}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              taxPercent: e.target.value,
            }))
          }
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Items</Label>
          {!item && (
            <Button type="button" onClick={addItem} size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Item
            </Button>
          )}
        </div>

        <div className="space-y-3">
          {formData.items.map((formItem: any, index: number) => {
            // Enhanced debugging untuk product lookup
            console.log(`PurchaseOrderForm: Item ${index} - Product ID:`, {
              itemProductId: formItem.productId,
              itemProductIdType: typeof formItem.productId,
              itemProductIdLength: formItem.productId?.length,
            });

            console.log(
              `PurchaseOrderForm: Item ${index} - Available Products:`,
              {
                totalProducts: products?.length || 0,
                sampleProductIds: products?.slice(0, 5).map((p) => ({
                  id: p._id,
                  idType: typeof p._id,
                  idLength: p._id?.length,
                  name: p.name,
                })),
              }
            );

            // Try multiple ways to find the product
            let product = products.find(
              (p: any) => p._id === formItem.productId
            );

            // If not found, try with string conversion
            if (!product && formItem.productId) {
              product = products.find(
                (p: any) => String(p._id) === String(formItem.productId)
              );
            }

            // If still not found, try with ObjectId comparison
            if (!product && formItem.productId) {
              product = products.find(
                (p: any) => p._id?.toString() === formItem.productId?.toString()
              );
            }

            // If still not found, try with numeric ID comparison (for legacy data)
            if (!product && formItem.productId) {
              product = products.find((p: any) => {
                // Check if product has a numeric ID field
                if (p.id && p.id.toString() === formItem.productId.toString()) {
                  return true;
                }
                // Check if product has a numeric _id field
                if (
                  p._id &&
                  typeof p._id === "number" &&
                  p._id.toString() === formItem.productId.toString()
                ) {
                  return true;
                }
                // Check if product has a productId field
                if (
                  p.productId &&
                  p.productId.toString() === formItem.productId.toString()
                ) {
                  return true;
                }
                // Check if product has a code field
                if (
                  p.code &&
                  p.code.toString() === formItem.productId.toString()
                ) {
                  return true;
                }
                return false;
              });
            }

            // If still not found, try to find by name (fallback)
            if (!product && formItem.productName) {
              product = products.find(
                (p: any) =>
                  p.name &&
                  p.name.toLowerCase() === formItem.productName.toLowerCase()
              );
            }

            console.log(
              `PurchaseOrderForm: Item ${index} - Product lookup result:`,
              {
                productId: formItem.productId,
                productFound: !!product,
                productName: product?.name,
                productIdMatched: product?._id,
                itemProductName: formItem.productName,
              }
            );

            return (
              <div
                key={index}
                className={`grid gap-2 items-end ${
                  !isDapurUser
                    ? "grid-cols-7"
                    : user?.role === "akunting" && user?.entityType === "dapur"
                      ? "grid-cols-7"
                      : "grid-cols-5"
                }`}
              >
                <div>
                  <Label>Product *</Label>
                  <Select
                    value={formItem.productId || ""}
                    onValueChange={(value) =>
                      updateItem(index, "productId", value)
                    }
                    disabled={!!item} // Disable when editing existing PO (item prop)
                  >
                    <SelectTrigger className={item ? "bg-muted" : ""}>
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((product: any) => (
                        <SelectItem key={product._id} value={product._id || ""}>
                          {product.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    value={formItem.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", parseFloat(e.target.value))
                    }
                  />
                </div>

                <div>
                  <Label>Unit</Label>
                  <Input
                    value={formItem.unit}
                    onChange={(e) => updateItem(index, "unit", e.target.value)}
                    disabled={!!item} // Disable when editing existing PO (item prop)
                    className={item ? "bg-muted" : ""}
                  />
                </div>

                {!isDapurUser && (
                  <>
                    <div>
                      <Label>Unit Price</Label>
                      <Input
                        type="string"
                        value={formItem.unitPrice}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "unitPrice",
                            parseFloat(e.target.value)
                          )
                        }
                      />
                    </div>

                    <div>
                      <Label>Total Price</Label>
                      <Input
                        value={
                          formItem.totalPrice
                            ? `Rp ${formItem.totalPrice.toLocaleString()}`
                            : "Rp 0"
                        }
                        readOnly
                        className="bg-muted"
                      />
                    </div>
                  </>
                )}

                {/* Dapur akunting melihat Buy Price dan Total */}
                {user?.role === "akunting" && user?.entityType === "dapur" && (
                  <>
                    <div>
                      <Label>Buy Price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formItem.unitPrice || 0}
                        onChange={(e) =>
                          updateItem(
                            index,
                            "unitPrice",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <Label>Total</Label>
                      <Input
                        type="number"
                        value={(
                          (formItem.quantity || 0) * (formItem.unitPrice || 0)
                        ).toFixed(2)}
                        readOnly
                        className="bg-muted"
                        placeholder="0"
                      />
                    </div>
                  </>
                )}

                {!item && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => removeItem(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {!isDapurUser || item ? (
        // Full summary for non-dapur users OR when editing existing PO
        <div className="space-y-4">
          {/* Supplier Summary */}
          <div className="p-4 border rounded-lg bg-blue-50">
            <Label className="text-sm font-medium text-blue-800">
              Selected Supplier
            </Label>
            <div className="mt-2">
              {(() => {
                // First, check for the top-level supplierId
                if (formData.supplierId) {
                  // Try to find the supplier name from the suppliers array
                  const supplierName =
                    suppliers?.find((s) => s._id === formData.supplierId)
                      ?.name ||
                    // Or from the first item that has this supplierId
                    formData.items.find(
                      (item) => item.supplierId === formData.supplierId
                    )?.supplierName ||
                    // Fallback to ID
                    `Supplier ${formData.supplierId.substring(0, 8)}...`;

                  return (
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="text-sm max-w-full flex-1"
                      >
                        <span className="truncate block" title={supplierName}>
                          {supplierName}
                        </span>
                      </Badge>
                    </div>
                  );
                }

                // If no top-level supplier, fall back to the previous counting logic
                const supplierCounts: { [key: string]: number } = {};
                const supplierNames: { [key: string]: string } = {};

                formData.items.forEach((item: any) => {
                  if (item.supplierId) {
                    supplierCounts[item.supplierId] =
                      (supplierCounts[item.supplierId] || 0) + 1;
                    supplierNames[item.supplierId] =
                      item.supplierName ||
                      `Supplier ${item.supplierId.substring(0, 8)}...`;
                  }
                });

                const mostCommonSupplier = Object.keys(supplierCounts).reduce(
                  (a, b) => (supplierCounts[a] > supplierCounts[b] ? a : b),
                  ""
                );

                if (mostCommonSupplier) {
                  return (
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="text-sm max-w-full flex-1"
                      >
                        <span
                          className="truncate block"
                          title={supplierNames[mostCommonSupplier]}
                        >
                          {supplierNames[mostCommonSupplier]}
                        </span>
                      </Badge>
                      <span className="text-sm text-blue-600 flex-shrink-0">
                        ({supplierCounts[mostCommonSupplier]} items)
                      </span>
                    </div>
                  );
                }
                return (
                  <span className="text-sm text-gray-500">
                    No supplier selected
                  </span>
                );
              })()}
            </div>
          </div>
          {/* Financial Summary */}
          <div className="grid grid-cols-3 gap-4 text-right">
            <div>
              <Label>Subtotal</Label>
              <div className="text-lg font-semibold">
                Rp{" "}
                {(item ? formData.storedSubtotal : subtotal).toLocaleString()}
              </div>
            </div>
            <div>
              <Label>Tax ({parseFloat(formData.taxPercent) || 0}%)</Label>
              <div className="text-lg font-semibold">
                Rp {(item ? formData.storedTax : tax).toLocaleString()}
              </div>
            </div>
            <div>
              <Label>Total</Label>
              <div className="text-xl font-bold text-green-600">
                Rp {(item ? formData.storedTotal : total).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      ) : (
        // Summary for dapur users
        <div className="text-right">
          {user?.role === "akunting" && user?.entityType === "dapur" ? (
            // Enhanced summary for dapur akunting
            <div className="grid grid-cols-3 gap-4 text-right">
              <div>
                <Label>Total Buy Price</Label>
                <div className="text-lg font-semibold text-green-600">
                  Rp{" "}
                  {formData.items
                    .reduce((total: number, item: any) => {
                      return total + (item.unitPrice || 0);
                    }, 0)
                    .toLocaleString()}
                </div>
              </div>
              <div>
                <Label>Total Items</Label>
                <div className="text-lg font-semibold">
                  {formData.items.length} items
                </div>
              </div>
              <div>
                <Label>Total Amount</Label>
                <div className="text-xl font-bold text-blue-600">
                  Rp{" "}
                  {formData.items
                    .reduce((total: number, item: any) => {
                      return (
                        total + (item.quantity || 0) * (item.unitPrice || 0)
                      );
                    }, 0)
                    .toLocaleString()}
                </div>
              </div>
            </div>
          ) : (
            // Simple summary for other dapur users
            <div>
              <Label>Total Items</Label>
              <div className="text-xl font-bold text-green-600">
                {formData.items.length} items
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Purchase Order
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const GoodsReceiptForm = ({
  item,
  purchaseOrders,
  suppliers,
  warehouses,
  products,
  goodsReceipts,
  dapurs,
  onSubmit,
  onClose,
}: any) => {
  const { user } = useAuth();

  // Debug logging untuk memastikan props diterima dengan benar
  console.log("GoodsReceiptForm: Props received:", {
    item: item ? "exists" : "null",
    purchaseOrdersCount: purchaseOrders?.length || 0,
    suppliersCount: suppliers?.length || 0,
    warehousesCount: warehouses?.length || 0,
    productsCount: products?.length || 0,
    goodsReceiptsCount: goodsReceipts?.length || 0,
    dapursCount: dapurs?.length || 0,
    user: user
      ? {
          role: user.role,
          entityType: user.entityType,
          entityId: user.entityId,
        }
      : "null",
  });

  // Debug warehouse data
  console.log("GoodsReceiptForm: Warehouse data:", {
    warehouses: warehouses?.map((w) => ({
      id: w._id,
      name: w.name,
      type: w.type,
      entityId: w.entityId,
    })),
    userEntityType: user?.entityType,
    userEntityId: user?.entityId,
  });
  const INITIAL_FORM_DATA = {
    poId: item?.poId || "",
    receiptDate: item?.receiptDate
      ? new Date(item.receiptDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    warehouseId: item?.warehouseId || "",
    supplierId: item?.supplierId || "",
    supplierName: item?.supplierName || "",
    dapurId: item?.dapurId || "",
    dapurName: item?.dapurName || "",
    items: item?.items || [
      {
        productId: "",
        quantity: 0,
        unit: "",
        receivedQuantity: 0,
        batchNumber: "",
        condition: "good",
      },
    ],
    notes: item?.notes || "",
    status: item?.status || "draft",
  };

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  function generateGRNNumber(existingNumbers: string[] = []) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const base = `GRN-${year}${month}-`;
    const nums = existingNumbers
      .filter((num) => num.startsWith(base))
      .map((num) => parseInt(num.replace(base, ""), 10))
      .filter((n) => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `${base}${String(next).padStart(3, "0")}`;
  }

  const handlePOChange = (poId: string) => {
    const po = purchaseOrders.find((p) => p._id === poId);
    if (po) {
      // Find supplier details
      const supplier = suppliers.find((s) => s._id === po.supplierId);
      // Find dapur details
      const dapur = dapurs.find(
        (d) => d._id === po.dapurId || d._id === po.entityId
      );

      console.log("GoodsReceiptForm: PO details found:", {
        poNumber: po.poNumber,
        supplierId: po.supplierId,
        supplierFound: !!supplier,
        dapurId: po.dapurId || po.entityId,
        dapurFound: !!dapur,
      });

      setFormData((prev) => ({
        ...prev,
        poId,
        supplierId: po.supplierId || "",
        supplierName: supplier?.name || po.supplierName || "",
        dapurId: po.dapurId || po.entityId || "",
        dapurName: dapur?.name || po.entityName || "",
        items: po.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
          receivedQuantity: 0,
          batchNumber: "",
          condition: "good", // Default condition
        })),
      }));
    }
  };

  useEffect(() => {
    if (item) {
      // Find supplier and dapur details if we have a PO
      let supplier = null;
      let dapur = null;

      if (item.poId) {
        const po = purchaseOrders.find((p) => p._id === item.poId);
        if (po) {
          supplier = suppliers.find((s) => s._id === po.supplierId);
          dapur = dapurs.find(
            (d) => d._id === po.dapurId || d._id === po.entityId
          );
        }
      }

      setFormData({
        poId: item.poId || "",
        receiptDate: item.receiptDate
          ? new Date(item.receiptDate).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0],
        warehouseId: item.warehouseId || "",
        supplierId: item.supplierId || supplier?.id || "",
        supplierName: item.supplierName || supplier?.name || "",
        dapurId: item.dapurId || dapur?.id || "",
        dapurName: item.dapurName || dapur?.name || "",
        status: item.status || "draft",
        items: item.items || [
          {
            productId: "",
            quantity: 0,
            unit: "",
            receivedQuantity: 0,
            batchNumber: "",
            condition: "good",
          },
        ],
        notes: item.notes || "",
      });
    }
  }, [item, purchaseOrders, suppliers, dapurs]);

  useEffect(() => {
    if (!formData.warehouseId && warehouses && warehouses.length === 1) {
      setFormData((prev) => ({ ...prev, warehouseId: warehouses[0]._id }));
    }
  }, [warehouses, formData.warehouseId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const grnNumber =
      item?.grnNumber ||
      generateGRNNumber((goodsReceipts || []).map((grn) => grn.grnNumber));
    onSubmit({
      ...formData,
      grnNumber,
      receiptDate: new Date(formData.receiptDate),
    });
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };

          // Auto-fill unit when product is selected
          if (field === "productId" && value) {
            const selectedProduct = (products || []).find(
              (p: any) => p._id === value
            );
            if (selectedProduct && selectedProduct.unit) {
              updatedItem.unit = selectedProduct.unit;
            }
          }

          return updatedItem;
        }
        return item;
      }),
    }));
  };

  // Debug logging untuk memahami masalah dropdown PO
  console.log(
    "GoodsReceiptForm: purchaseOrders received:",
    purchaseOrders?.length || 0
  );
  console.log("GoodsReceiptForm: user info:", {
    role: user?.role,
    entityType: user?.entityType,
    entityId: user?.entityId,
  });
  console.log(
    "GoodsReceiptForm: Sample purchaseOrders:",
    purchaseOrders?.slice(0, 3)
  );

  // Filter PO berdasarkan role dan status
  const filteredPOs = (purchaseOrders || [])
    .filter((po) => {
      console.log("GoodsReceiptForm: Checking PO:", {
        poNumber: po.poNumber,
        status: po.status,
        entityId: po.entityId,
        entityType: po.entityType,
        userRole: user?.role,
        userEntityType: user?.entityType,
        userEntityId: user?.entityId,
      });

      // Filter berdasarkan role dan entity
      if (user?.role === "superadmin") {
        console.log("GoodsReceiptForm: Superadmin - allowing PO:", po.poNumber);
        return true; // Superadmin bisa lihat semua
      }

      if (user?.entityType === "koperasi") {
        // Koperasi bisa lihat PO sendiri dan PO dari dapur yang dikirim ke koperasi
        const allowed =
          po.entityType === "DAPUR" || po.entityType === "KOPERASI";
        console.log(
          "GoodsReceiptForm: Koperasi user - PO allowed:",
          allowed,
          "for PO:",
          po.poNumber
        );
        return allowed;
      }

      if (user?.entityType === "dapur") {
        // Dapur bisa lihat PO sendiri dan PO dari koperasi yang ditujukan ke dapur
        const allowed =
          po.entityId === user.entityId || po.targetEntityId === user.entityId;
        console.log(
          "GoodsReceiptForm: Dapur user - PO allowed:",
          allowed,
          "for PO:",
          po.poNumber
        );
        return allowed;
      }

      console.log(
        "GoodsReceiptForm: No matching user type - denying PO:",
        po.poNumber
      );
      return false;
    })
    .filter((po) => {
      // Filter berdasarkan status yang sudah dibayar - hanya confirmed
      const allowedStatuses = ["confirmed"];
      const allowed = allowedStatuses.includes(po.status);
      console.log(
        "GoodsReceiptForm: Status check - PO:",
        po.poNumber,
        "Status:",
        po.status,
        "Allowed:",
        allowed
      );
      return allowed;
    });

  console.log("GoodsReceiptForm: Filtered POs count:", filteredPOs.length);
  console.log(
    "GoodsReceiptForm: Filtered POs:",
    filteredPOs.map((po) => ({ poNumber: po.poNumber, status: po.status }))
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        {/* Purchase Order Selection */}
        <div>
          <Label>Purchase Order *</Label>
          <Select value={formData.poId} onValueChange={handlePOChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select PO" />
            </SelectTrigger>
            <SelectContent>
              {filteredPOs.length === 0 ? (
                <SelectItem value="" disabled>
                  No available Purchase Orders
                </SelectItem>
              ) : (
                filteredPOs.map((po) => {
                  const supplier = (suppliers || []).find(
                    (s) => s._id === po.supplierId
                  );
                  const dapur = (dapurs || []).find(
                    (d) => d._id === po.entityId
                  );

                  let source = "";
                  if (po.entityId && po.entityType === "SUPPLIER") {
                    source = `For ${supplier?.name || "Supplier"}`;
                  } else if (po.entityId) {
                    source = `From ${dapur?.name || "Dapur"}`;
                  } else {
                    source = `To ${supplier?.name || "Supplier"}`;
                  }

                  return (
                    <SelectItem key={po._id} value={po._id || ""}>
                      <div className="flex flex-col">
                        <span className="font-medium">{po.poNumber}</span>
                        <span className="text-xs text-muted-foreground">
                          {source} - {po.status} - Rp{" "}
                          {po.total?.toLocaleString() || 0}
                        </span>
                      </div>
                    </SelectItem>
                  );
                })
              )}
            </SelectContent>
          </Select>
          {filteredPOs.length === 0 && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>No Purchase Orders Available</strong>
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                • Make sure you have Purchase Orders with status: approved,
                confirmed, sent_to_koperasi, or received_by_koperasi
              </p>
              <p className="text-xs text-yellow-700">
                • Your role ({user?.role}) and entity ({user?.entityType}) may
                limit which POs you can see
              </p>
              <p className="text-xs text-yellow-700">
                • Total POs in system: {purchaseOrders.length}
              </p>
            </div>
          )}
          {formData.poId && (
            <div className="mt-2 text-sm text-muted-foreground">
              {(() => {
                const selectedPO = (purchaseOrders || []).find(
                  (po) => po._id === formData.poId
                );
                if (selectedPO) {
                  const supplier = (suppliers || []).find(
                    (s) => s._id === selectedPO.supplierId
                  );
                  const dapur = (dapurs || []).find(
                    (d) => d._id === selectedPO.entityId
                  );
                  return (
                    <div>
                      <p>
                        <strong>Supplier:</strong> {supplier?.name || "N/A"}
                      </p>
                      <p>
                        <strong>Dapur:</strong> {dapur?.name || "N/A"}
                      </p>
                      <p>
                        <strong>Total:</strong> Rp{" "}
                        {selectedPO.total?.toLocaleString() || 0}
                      </p>
                      <p>
                        <strong>Status:</strong> {selectedPO.status}
                      </p>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          )}
        </div>
        {/* Supplier Info */}
        <div>
          <Label>Supplier</Label>
          <div className="mt-2 p-3 bg-gray-50 rounded-md">
            <div className="text-sm">
              {formData.supplierName || "Select a Purchase Order"}
            </div>
          </div>
        </div>

        {/* Dapur Info */}
        <div>
          <Label>Dapur</Label>
          <div className="mt-2 p-3 bg-gray-50 rounded-md">
            <div className="text-sm">
              {formData.dapurName || "Select a Purchase Order"}
            </div>
          </div>
        </div>

        {/* Receipt Date */}
        <div>
          <Label>Receipt Date *</Label>
          <Input
            type="date"
            value={formData.receiptDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, receiptDate: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Warehouse *</Label>
          <Select
            value={formData.warehouseId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, warehouseId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select warehouse" />
            </SelectTrigger>
            <SelectContent>
              {(warehouses || []).length === 0 ? (
                <SelectItem value="" disabled>
                  No warehouses available
                </SelectItem>
              ) : (
                (warehouses || []).map((warehouse: Warehouse) => (
                  <SelectItem key={warehouse._id} value={warehouse._id || ""}>
                    {warehouse.name} ({warehouse.type})
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
          {(warehouses || []).length === 0 && (
            <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-800">
                <strong>No Warehouses Available</strong>
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                • Make sure warehouses exist for your entity type (
                {user?.entityType})
              </p>
              <p className="text-xs text-yellow-700">
                • Total warehouses in system: {warehouses?.length || 0}
              </p>
            </div>
          )}
        </div>
        <div>
          <Label>Status *</Label>
          <Select
            value={formData.status}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, status: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Items</Label>
        {formData.items.length === 0 ? (
          <div className="mt-2 p-4 border rounded bg-muted text-center text-muted-foreground">
            Pilih Purchase Order terlebih dahulu untuk melihat items
          </div>
        ) : (
          <div className="space-y-3 mt-2">
            {formData.items.map((item: any, index: number) => {
              const product = products.find((p) => p._id === item.productId);
              const isOverReceived = item.receivedQuantity > item.quantity;

              return (
                <div
                  key={index}
                  className={`grid grid-cols-6 gap-2 items-end p-3 border rounded ${
                    isOverReceived ? "border-red-200 bg-red-50" : ""
                  }`}
                >
                  <div>
                    <Label>Product</Label>
                    <Input
                      value={product?.name || ""}
                      readOnly
                      className="bg-muted"
                    />
                  </div>
                  <div>
                    <Label>Ordered Qty</Label>
                    <Input
                      value={item.quantity}
                      readOnly
                      className="bg-muted"
                    />
                  </div>
                  <div>
                    <Label>Unit</Label>
                    <Input value={item.unit} readOnly className="bg-muted" />
                  </div>
                  <div>
                    <Label>Received Qty *</Label>
                    <Input
                      type="number"
                      min="0"
                      max={item.quantity * 1.1} // Allow 10% over-receipt
                      value={item.receivedQuantity}
                      onChange={(e) =>
                        updateItem(
                          index,
                          "receivedQuantity",
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className={isOverReceived ? "border-red-500" : ""}
                    />
                    {isOverReceived && (
                      <p className="text-xs text-red-500 mt-1">
                        Melebihi quantity yang dipesan
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Batch Number</Label>
                    <Input
                      value={item.batchNumber}
                      onChange={(e) =>
                        updateItem(index, "batchNumber", e.target.value)
                      }
                      placeholder="Opsional"
                    />
                  </div>
                  <div>
                    <Label>Condition</Label>
                    <Select
                      value={item.condition || "good"}
                      onValueChange={(value) =>
                        updateItem(index, "condition", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="damaged">Damaged</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Summary */}
        {formData.items.length > 0 && (
          <div className="mt-4 p-3 border rounded bg-muted">
            <h4 className="font-medium mb-2">Summary:</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium">Total Items:</span>{" "}
                {formData.items.length}
              </div>
              <div>
                <span className="font-medium">Total Ordered:</span>{" "}
                {formData.items.reduce(
                  (sum, item) => sum + (item.quantity || 0),
                  0
                )}
              </div>
              <div>
                <span className="font-medium">Total Received:</span>{" "}
                {formData.items.reduce(
                  (sum, item) => sum + (item.receivedQuantity || 0),
                  0
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div>
        <Label>Notes</Label>
        <Textarea
          value={formData.notes}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, notes: e.target.value }))
          }
          rows={3}
        />
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Goods Receipt Note
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default PurchaseModule;
