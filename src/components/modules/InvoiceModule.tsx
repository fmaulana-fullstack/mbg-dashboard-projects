import { useState, useEffect, useCallback } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Edit,
  Trash2,
  CheckCircle,
  Eye,
  RefreshCw,
  Printer,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Invoice,
  getInvoices,
  updateInvoice,
  deleteInvoice,
  markInvoiceAsPaid,
  testInvoices,
  testRegularInvoices,
  debugInvoices,
} from "@/services/invoiceService";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { getKoperasiById } from "@/services/koperasiService";
import { getPurchaseOrders } from "@/services/purchaseOrderService";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";
import { getProducts } from "@/services/productService";

import { TableSkeleton } from "@/components/ui/loading";
import { LoadingSpinner } from "@/components/ui/loading";

// Types
interface FilterState {
  status: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  searchTerm: string;
}

interface LoadingState {
  main: boolean;
  deleting: string | null;
  updating: boolean;
}

interface DialogState {
  create: boolean;
  detail: boolean;
  edit: boolean;
}

const InvoiceModule = () => {
  // Main data states
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [filteredInvoices, setFilteredInvoices] = useState<Invoice[]>([]);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [koperasiProfile, setKoperasiProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);

  // Loading states
  const [loading, setLoading] = useState<LoadingState>({
    main: true,
    deleting: null,
    updating: false,
  });
  const [deletingInvoiceId, setDeletingInvoiceId] = useState<string | null>(
    null
  );
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // Filter states
  const [filters, setFilters] = useState<FilterState>({
    status: "all",
    dateRange: { start: null, end: null },
    searchTerm: "",
  });

  // Dialog states
  const [dialogs, setDialogs] = useState<DialogState>({
    create: false,
    detail: false,
    edit: false,
  });
  const { toast } = useToast();
  const { user } = useAuth();
  const { withModuleLoading } = useModuleLoading("Invoice Management");
  const { printDocument } = usePrinterSettings();
  const [progress, setProgress] = useState(0);

  // Helper function to get PO name from sourcePOId
  const getPOName = useCallback(
    (sourcePOId: string) => {
      if (!sourcePOId) return "";
      const po = purchaseOrders.find((p) => p._id === sourcePOId);
      return po?.poNumber || sourcePOId;
    },
    [purchaseOrders]
  );

  // Filter invoices based on all criteria
  const filterInvoices = useCallback(() => {
    let result = [...invoices];

    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter((invoice) => invoice.status === statusFilter);
    }

    // Apply filters from filters state
    if (filters.status !== "all") {
      result = result.filter((invoice) => invoice.status === filters.status);
    }

    // Apply date range filter
    if (filters.dateRange.start && filters.dateRange.end) {
      result = result.filter((invoice) => {
        const invoiceDate = new Date(invoice.invoiceDate);
        return (
          invoiceDate >= filters.dateRange.start! &&
          invoiceDate <= filters.dateRange.end!
        );
      });
    }

    // Apply search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      result = result.filter((invoice) => {
        const invoiceNumber = invoice.invoiceNumber?.toLowerCase() || "";
        const poNumber = invoice.sourcePOId
          ? getPOName(invoice.sourcePOId)?.toLowerCase() || ""
          : "";

        return (
          invoiceNumber.includes(searchLower) || poNumber.includes(searchLower)
        );
      });
    }

    setFilteredInvoices(result);
  }, [invoices, filters, statusFilter, getPOName]);

  useEffect(() => {
    // Load data in sequence to ensure purchaseOrders are available for filtering
    const loadData = async () => {
      await loadProducts();
      await loadPurchaseOrders();
      await loadInvoices();
    };
    loadData();
  }, []);

  // Effect untuk menjalankan filter setiap kali invoices atau filters berubah
  useEffect(() => {
    filterInvoices();
  }, [filterInvoices, invoices, filters, statusFilter]);

  const loadInvoices = async () => {
    try {
      setProgress(10);
      await withModuleLoading(async () => {
        setLoading((prev) => ({ ...prev, main: true }));
        setProgress(30);
        const data = await getInvoices();
        console.log(
          "InvoiceModule: Loaded invoices count:",
          Array.isArray(data) ? data.length : "Not an array"
        );

        // Filter invoices for supplier - hanya invoice yang terkait dengan PO mereka
        let filteredData = data;
        if (user?.entityType === "supplier") {
          // Supplier hanya melihat invoice yang terkait dengan PO mereka
          filteredData = data.filter((invoice: any) => {
            // Cek apakah invoice terkait dengan PO yang ditujukan kepada supplier ini
            if (invoice.sourcePOId) {
              const relatedPO = purchaseOrders.find(
                (po: any) => po._id === invoice.sourcePOId
              );
              return relatedPO && relatedPO.supplierId === user?.entityId;
            }
            return false;
          });
        }

        setInvoices(filteredData);
        setProgress(70);

        setProgress(100);
      }, "Loading invoices...");
    } catch (error: any) {
      setProgress(0);
      console.error("InvoiceModule: Error loading invoices:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to load invoices",
        variant: "destructive",
      });
    } finally {
      setLoading((prev) => ({ ...prev, main: false }));
      setTimeout(() => setProgress(0), 500);
    }
  };

  const loadProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
    } catch (error) {
      setProducts([]);
    }
  };

  const loadPurchaseOrders = async () => {
    try {
      const data = await getPurchaseOrders();
      setPurchaseOrders(data);
    } catch (error) {
      setPurchaseOrders([]);
    }
  };

  // Helper to inject productName into invoice items

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "paid":
        return "default";
      case "sent":
        return "secondary";
      case "draft":
        return "outline";
      case "overdue":
        return "destructive";
      case "cancelled":
        return "destructive";
      case "goods_sent":
        return "default";
      default:
        return "outline";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "paid":
        return "Lunas";
      case "sent":
        return "Terkirim";
      case "draft":
        return "Draft";
      case "overdue":
        return "Jatuh Tempo";
      case "cancelled":
        return "Dibatalkan";
      case "goods_sent":
        return "Barang Dikirim";
      default:
        return status;
    }
  };

  // Helper functions
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID");
  };

  // Helper function to get product name from productId
  const getProductNameById = useCallback(
    (productId: string, fallback?: string) => {
      if (!productId) return fallback || "Unknown Product";
      
      const product = products.find((p) => p._id === productId);
      if (product && product.name) return product.name;
      if (fallback) return fallback;
      
      // If no product found and no fallback, return a more descriptive name
      return `Product ${productId.slice(-8)}`;
    },
    [products]
  );

  const handleMarkAsPaid = async (invoice: Invoice) => {
    try {
      await markInvoiceAsPaid(invoice._id);
      toast({
        title: "Success",
        description: "Invoice marked as paid successfully",
      });
      loadInvoices();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to mark invoice as paid",
        variant: "destructive",
      });
    }
  };

  const handleUpdateInvoice = async (invoice: Invoice) => {
    try {
      await updateInvoice(invoice._id, invoice);
      toast({
        title: "Success",
        description: "Invoice updated successfully",
      });
      setEditDialogOpen(false);
      loadInvoices();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.message || "Failed to update invoice",
        variant: "destructive",
      });
    }
  };

  const handleDeleteInvoice = async (invoice: Invoice) => {
    try {
      setDeletingInvoiceId(invoice._id);
      await deleteInvoice(invoice._id);

      // Immediately update state by removing the deleted invoice
      setInvoices((prevInvoices) =>
        prevInvoices.filter((inv) => inv._id !== invoice._id)
      );

      toast({
        title: "Success",
        description: "Invoice deleted successfully",
      });

      // Also reload from server to ensure consistency
      setTimeout(() => {
        loadInvoices();
      }, 100);
    } catch (error: any) {
      console.error("🔍 InvoiceModule: Delete error:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to delete invoice",
        variant: "destructive",
      });
    } finally {
      setDeletingInvoiceId(null);
    }
  };

  const handlePrintInvoice = async (invoice: Invoice) => {
    try {
      let koperasiProfile = null;
      
      // Try to get koperasi profile from user entityId first
      if (user?.entityType === "koperasi" && user.entityId && user.entityId !== "system") {
        try {
          koperasiProfile = await getKoperasiById(user.entityId);
        } catch (error) {
          console.warn("Failed to fetch koperasi profile from user.entityId:", error);
        }
      }
      
      // Fallback: if invoice.entityId exists and is not "system", try fetch koperasi profile by that
      if (!koperasiProfile && invoice.entityId && invoice.entityId !== "system") {
        try {
          koperasiProfile = await getKoperasiById(invoice.entityId);
        } catch (error) {
          console.warn("Failed to fetch koperasi profile from invoice.entityId:", error);
        }
      }

      // Inject product names first
      const invoiceWithNames = injectProductNames(invoice);
      // Merge bank info into invoice data
      const invoiceWithBank = {
        ...invoiceWithNames,
        entityName: koperasiProfile?.name || invoice.entityName || "Koperasi",
        entitySubName: koperasiProfile?.description || "",
        bankAccount: koperasiProfile?.bankAccount || "",
        accountName: koperasiProfile?.accountName || "",
        bankName: koperasiProfile?.bankName || "",
      };

      await printDocument("invoice", invoiceWithBank);
      toast({
        title: "Success",
        description: "Invoice print window opened",
      });
    } catch (error: any) {
      console.error("Error in handlePrintInvoice:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to print invoice",
        variant: "destructive",
      });
    }
  };

  const handleTestInvoices = async () => {
    try {
      const testData = await testInvoices();
      toast({
        title: "Test Result",
        description: `Test completed. Found ${testData.count} invoices. Check console for details.`,
      });
    } catch (error: any) {
      console.error("🔍 InvoiceModule: Test error:", error);
      toast({
        title: "Test Error",
        description: error?.message || "Failed to test invoices",
        variant: "destructive",
      });
    }
  };


  // Helper function to inject product names
  const injectProductNames = (invoice: Invoice) => {
    if (!invoice || !Array.isArray(invoice.items)) return invoice;

    const itemsWithNames = invoice.items.map((item) => {
      const productName = getProductNameById(item.productId, item.productName);

      return {
        ...item,
        productName,
      };
    });

    return {
      ...invoice,
      items: itemsWithNames,
    };
  };
  // Debug logging
  // When opening detail dialog, inject product names
  const handleOpenDetailDialog = async (invoice: Invoice) => {
    // Ensure products are loaded before opening dialog
    if (products.length === 0) {
      console.log("InvoiceModule: Products not loaded, loading products first...");
      await loadProducts();
    }
    
    const invoiceWithNames = injectProductNames(invoice);
    setSelectedInvoice(invoiceWithNames);
    setDetailDialogOpen(true);
    
    let profile = null;
    try {
      // Try to get koperasi profile from user entityId first
      if (user?.entityType === "koperasi" && user.entityId && user.entityId !== "system") {
        try {
          profile = await getKoperasiById(user.entityId);
        } catch (error) {
          console.warn("Failed to fetch koperasi profile from user.entityId:", error);
        }
      }
      
      // Fallback: if invoice.entityId exists and is not "system", try fetch koperasi profile by that
      if (!profile && invoice.entityId && invoice.entityId !== "system") {
        try {
          profile = await getKoperasiById(invoice.entityId);
        } catch (error) {
          console.warn("Failed to fetch koperasi profile from invoice.entityId:", error);
        }
      }
    } catch (error) {
      console.error("Error fetching koperasi profile:", error);
    }
    
    setKoperasiProfile(profile);
  };

  // When opening edit dialog, inject product names
  const handleEditDialogOpen = (invoice: Invoice) => {
    const invoiceWithNames = injectProductNames(invoice);
    setSelectedInvoice(invoiceWithNames);
    setEditDialogOpen(true);
  };

  const handleSendGoods = async (invoice: Invoice) => {
    try {
      // Update invoice status to "goods_sent"
      await updateInvoice(invoice._id!, { status: "goods_sent" });

      toast({
        title: "Success",
        description: "Goods sent successfully. Invoice status updated.",
      });

      // Reload invoices
      loadInvoices();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to send goods.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          {user?.entityType === "supplier"
            ? "My Invoices"
            : "Invoice Management"}
        </h2>
        <p className="text-muted-foreground">
          {user?.entityType === "supplier"
            ? "View and manage invoices related to your purchase orders."
            : "Manage invoices and payment status."}
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>
                {user?.entityType === "supplier" ? "My Invoices" : "Invoices"}
              </CardTitle>
              <CardDescription>
                {user?.entityType === "supplier"
                  ? "View and manage invoices related to your purchase orders"
                  : "View and manage all invoices"}
              </CardDescription>
            </div>
            <Button
              onClick={loadInvoices}
              variant="outline"
              size="sm"
              disabled={loading.main}
            >
              {loading.main ? (
                <LoadingSpinner size="sm" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Refresh
            </Button>
          </div>
        </CardHeader>

        {/* Status Filter for Supplier */}
        {user?.entityType === "supplier" && (
          <div className="px-6 pb-4">
            <div className="flex items-center gap-4">
              <Label htmlFor="status-filter" className="text-sm font-medium">
                Filter by Status:
              </Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="sent">Sent</SelectItem>
                  <SelectItem value="goods_sent">Goods Sent</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

                <CardContent>
          {loading.main ? (
            <TableSkeleton rows={5} columns={6} />
          ) : (
            <div className="space-y-4">
              {filteredInvoices.map((invoice) => (
                <div
                  key={invoice._id}
                  className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">
                          {invoice.invoiceNumber}
                        </h3>
                        <Badge variant={getStatusBadgeVariant(invoice.status)}>
                          {getStatusText(invoice.status)}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>Date: {formatDate(invoice.invoiceDate)}</p>
                        <p>Due Date: {formatDate(invoice.dueDate)}</p>
                        <p>Total: {formatCurrency(invoice.total)}</p>
                        {invoice.sourcePOId && (
                          <p>Source PO: {getPOName(invoice.sourcePOId)}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePrintInvoice(invoice)}
                        title="Print Invoice"
                      >
                        <Printer className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleOpenDetailDialog(invoice)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      {/* Mark as Paid button for Koperasi Akunting */}
                      {user?.role === "akunting" &&
                        user?.entityType === "koperasi" &&
                        invoice.status === "sent" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleMarkAsPaid(invoice)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Mark Paid
                          </Button>
                        )}

                      {/* Send Goods button for Supplier */}
                      {user?.entityType === "supplier" &&
                        invoice.status === "sent" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSendGoods(invoice)}
                          >
                            <Package className="h-4 w-4 mr-1" />
                            Send Goods
                          </Button>
                        )}
                      {user?.role === "akunting" &&
                        user?.entityType === "koperasi" &&
                        invoice.status === "draft" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditDialogOpen(invoice)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        )}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="destructive"
                            size="sm"
                            title="Delete Invoice"
                            disabled={deletingInvoiceId === invoice._id}
                          >
                            {deletingInvoiceId === invoice._id ? (
                              <LoadingSpinner size="sm" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Invoice</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete invoice "
                              {invoice.invoiceNumber}"? This action cannot be
                              undone and will permanently remove the invoice
                              from the system.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="py-4">
                            <div className="bg-gray-50 p-3 rounded-md">
                              <p className="text-sm font-medium">
                                Invoice Details:
                              </p>
                              <p className="text-sm text-gray-600">
                                Number: {invoice.invoiceNumber}
                              </p>
                              <p className="text-sm text-gray-600">
                                Date: {formatDate(invoice.invoiceDate)}
                              </p>
                              <p className="text-sm text-gray-600">
                                Total: {formatCurrency(invoice.total)}
                              </p>
                              <p className="text-sm text-gray-600">
                                Status: {getStatusText(invoice.status)}
                              </p>
                            </div>
                            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
                              <p className="text-sm text-red-700">
                                <strong>Warning:</strong> Deleting this invoice
                                will remove all associated data including
                                payment records and cannot be recovered.
                              </p>
                            </div>
                          </div>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              disabled={deletingInvoiceId === invoice._id}
                            >
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeleteInvoice(invoice)}
                              disabled={deletingInvoiceId === invoice._id}
                            >
                              {deletingInvoiceId === invoice._id ? (
                                <>
                                  <LoadingSpinner className="h-4 w-4 mr-2" />
                                  Deleting...
                                </>
                              ) : (
                                "Delete"
                              )}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </div>
              ))}
              {filteredInvoices.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  {user?.entityType === "supplier"
                    ? "No invoices found for your purchase orders. Invoices will appear here once they are generated from confirmed purchase orders."
                    : "No invoices found"}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Invoice Number</Label>
                  <p className="font-semibold">
                    {selectedInvoice.invoiceNumber}
                  </p>
                </div>
                <div>
                  <Label className="me-2">Status</Label>
                  <Badge
                    variant={getStatusBadgeVariant(selectedInvoice.status)}
                  >
                    {getStatusText(selectedInvoice.status)}
                  </Badge>
                </div>
                <div>
                  <Label>Invoice Date</Label>
                  <p>{formatDate(selectedInvoice.invoiceDate)}</p>
                </div>
                <div>
                  <Label>Due Date</Label>
                  <p>{formatDate(selectedInvoice.dueDate)}</p>
                </div>
                {selectedInvoice.deliveryAddress && (
                  <div className="col-span-2">
                    <Label>Delivery Address</Label>
                    <p>{selectedInvoice.deliveryAddress}</p>
                  </div>
                )}
                {selectedInvoice.notes && (
                  <div className="col-span-2">
                    <Label>Notes</Label>
                    <p>{selectedInvoice.notes}</p>
                  </div>
                )}
              </div>

              <div>
                <Label>Items</Label>
                <div className="border rounded-lg mt-2">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left">Product</th>
                        <th className="px-4 py-2 text-left">Quantity</th>
                        <th className="px-4 py-2 text-left">Unit</th>
                        <th className="px-4 py-2 text-left">Unit Price</th>
                        <th className="px-4 py-2 text-left">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.items.map((item, index) => (
                        <tr key={index} className="border-t">
                          <td className="px-4 py-2">
                            {getProductNameById(
                              item.productId,
                              item.productName
                            )}
                          </td>
                          <td className="px-4 py-2">{item.quantity}</td>
                          <td className="px-4 py-2">{item.unit}</td>
                          <td className="px-4 py-2">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="px-4 py-2">
                            {formatCurrency(item.totalPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr className="border-t-2">
                        <td
                          colSpan={4}
                          className="px-4 py-2 text-right font-semibold"
                        >
                          Subtotal:
                        </td>
                        <td className="px-4 py-2 font-semibold">
                          {formatCurrency(selectedInvoice.subtotal)}
                        </td>
                      </tr>
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-2 text-right font-semibold"
                        >
                          Tax:
                        </td>
                        <td className="px-4 py-2 font-semibold">
                          {formatCurrency(selectedInvoice.tax)}
                        </td>
                      </tr>
                      <tr className="border-t-2">
                        <td
                          colSpan={4}
                          className="px-4 py-2 text-right font-bold text-lg"
                        >
                          Total:
                        </td>
                        <td className="px-4 py-2 font-bold text-lg">
                          {formatCurrency(selectedInvoice.total)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {selectedInvoice && (
                <div className="border rounded-lg p-4 bg-gray-50 mt-4">
                  <h4 className="font-semibold mb-2">Info Rekening Koperasi</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="font-medium">Nama Bank:</span>{" "}
                      {koperasiProfile?.bankName || "-"}
                    </div>
                    <div>
                      <span className="font-medium">Nomor Rekening:</span>{" "}
                      {koperasiProfile?.bankAccount || "-"}
                    </div>
                    <div>
                      <span className="font-medium">Atas Nama:</span>{" "}
                      {koperasiProfile?.accountName || "-"}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => handlePrintInvoice(selectedInvoice)}
                >
                  <Printer className="h-4 w-4 mr-2" />
                  Print Invoice
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setDetailDialogOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Invoice</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <Select
                  value={selectedInvoice.status}
                  onValueChange={(value) =>
                    setSelectedInvoice({
                      ...selectedInvoice,
                      status: value as any,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Input
                  id="notes"
                  value={selectedInvoice.notes || ""}
                  onChange={(e) =>
                    setSelectedInvoice({
                      ...selectedInvoice,
                      notes: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label>Items</Label>
                {selectedInvoice.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-5 gap-2 items-end mb-2"
                  >
                    <div>
                      <Label>Product Name/Description</Label>
                      <Input
                        value={getProductNameById(
                          item.productId,
                          item.productName
                        )}
                        onChange={(e) => {
                          const items = [...selectedInvoice.items];
                          items[idx] = {
                            ...items[idx],
                            productName: e.target.value,
                          };
                          setSelectedInvoice({ ...selectedInvoice, items });
                        }}
                      />
                    </div>
                    <div>
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const items = [...selectedInvoice.items];
                          items[idx] = {
                            ...items[idx],
                            quantity: parseFloat(e.target.value),
                          };
                          setSelectedInvoice({ ...selectedInvoice, items });
                        }}
                      />
                    </div>
                    <div>
                      <Label>Unit</Label>
                      <Input
                        value={item.unit}
                        onChange={(e) => {
                          const items = [...selectedInvoice.items];
                          items[idx] = { ...items[idx], unit: e.target.value };
                          setSelectedInvoice({ ...selectedInvoice, items });
                        }}
                      />
                    </div>
                    <div>
                      <Label>Unit Price</Label>
                      <Input
                        type="number"
                        value={item.unitPrice}
                        onChange={(e) => {
                          const items = [...selectedInvoice.items];
                          items[idx] = {
                            ...items[idx],
                            unitPrice: parseFloat(e.target.value),
                          };
                          setSelectedInvoice({ ...selectedInvoice, items });
                        }}
                      />
                    </div>
                    <div>
                      <Label>Total</Label>
                      <Input
                        type="number"
                        value={item.totalPrice}
                        onChange={(e) => {
                          const items = [...selectedInvoice.items];
                          items[idx] = {
                            ...items[idx],
                            totalPrice: parseFloat(e.target.value),
                          };
                          setSelectedInvoice({ ...selectedInvoice, items });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button onClick={() => handleUpdateInvoice(selectedInvoice)}>
                  Update Invoice
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default InvoiceModule;
