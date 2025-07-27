import React, { useState, useEffect } from "react";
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
  Send,
  CheckCircle,
  Package,
  AlertCircle,
  Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  PurchaseRequest,
  PurchaseOrder,
  GoodsReceiptNote,
  Product,
  Warehouse,
} from "@/lib/db";
import { Dapur, Supplier } from "@/lib/entities";
import { getProducts } from "@/services/productService";
import { getSuppliers } from "@/services/supplierService";
import { getDapurs } from "@/services/dapurService";
import { getWarehouses } from "@/services/warehouseService";
import {
  getPurchaseRequests,
  createPurchaseRequest,
  updatePurchaseRequest,
  deletePurchaseRequest,
} from "@/services/purchaseRequestService";
import {
  getPurchaseOrders,
  createPurchaseOrder,
  updatePurchaseOrder,
  deletePurchaseOrder,
} from "@/services/purchaseOrderService";
import {
  getGoodsReceiptNotes,
  createGoodsReceiptNote,
  updateGoodsReceiptNote,
  deleteGoodsReceiptNote,
} from "@/services/goodsReceiptNoteService";

const PurchaseModule = () => {
  const [purchaseRequests, setPurchaseRequests] = useState<PurchaseRequest[]>(
    []
  );
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [goodsReceipts, setGoodsReceipts] = useState<GoodsReceiptNote[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [dapurs, setDapurs] = useState<Dapur[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("requests");
  const [formType, setFormType] = useState<"pr" | "po" | "grn">("pr");
  const { toast } = useToast();
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusPOEditing, setStatusPOEditing] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const [searchPR, setSearchPR] = useState("");
  const [searchPO, setSearchPO] = useState("");
  const [searchGRN, setSearchGRN] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [pr, po, grn, prod, supp, dap, wh] = await Promise.all([
      getPurchaseRequests(),
      getPurchaseOrders(),
      getGoodsReceiptNotes(),
      getProducts(),
      getSuppliers(),
      getDapurs(),
      getWarehouses(),
    ]);
    setPurchaseRequests(pr);
    setPurchaseOrders(po);
    setGoodsReceipts(grn);
    setProducts(prod);
    setSuppliers(supp);
    setDapurs(dap);
    setWarehouses(wh);
  };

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
    setEditingItem(null);
    setFormType("grn");
    setIsFormOpen(true);
  };

  const handleEditItem = (item: any, type: "pr" | "po" | "grn") => {
    setEditingItem(item);
    setFormType(type);
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string, type: "pr" | "po" | "grn") => {
    if (type === "pr") await deletePurchaseRequest(id);
    else if (type === "po") await deletePurchaseOrder(id);
    else if (type === "grn") await deleteGoodsReceiptNote(id);
    loadData();
    toast({
      title: "Success",
      description: "Item deleted successfully.",
    });
  };

  // Fungsi generate nomor PR/PO unik
  function generateNumber(prefix: string, existingNumbers: string[] = []) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const base = `${prefix}-${year}${month}-`;
    const nums = (existingNumbers || [])
      .filter((num) => typeof num === "string" && num.startsWith(base))
      .map((num) => parseInt(num.replace(base, ""), 10))
      .filter((n) => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `${base}${String(next).padStart(3, "0")}`;
  }

  const handleSubmitForm = async (formData: any) => {
    if (formType === "pr") {
      if (editingItem) {
        await updatePurchaseRequest(editingItem._id, formData);
        toast({ title: "Success", description: "PR updated successfully." });
      } else {
        const prNumber =
          formData.prNumber ||
          generateNumber(
            "PR",
            purchaseRequests.map((pr) => pr.prNumber)
          );
        await createPurchaseRequest({ ...formData, prNumber });
        toast({ title: "Success", description: "PR created successfully." });
      }
    } else if (formType === "po") {
      const subtotal = formData.items.reduce(
        (sum: number, item: any) => sum + item.totalPrice,
        0
      );
      const taxPercent = Number(formData.taxPercent) || 0;
      const tax = Math.round(subtotal * (taxPercent / 100));
      const total = subtotal + tax;
      if (editingItem) {
        await updatePurchaseOrder(editingItem._id, { ...formData, tax, total });
        toast({ title: "Success", description: "PO updated successfully." });
      } else {
        const poNumber =
          formData.poNumber ||
          generateNumber(
            "PO",
            purchaseOrders.map((po) => po.poNumber)
          );
        const createdPO = await createPurchaseOrder({
          ...formData,
          poNumber,
          tax,
          total,
        });
        toast({ title: "Success", description: "PO created successfully." });
        if (formData.createdFromPRId) {
          await updatePurchaseRequest(formData.createdFromPRId, {
            status: "converted",
            convertedToPOId: createdPO._id,
          });
        }
      }
    } else if (formType === "grn") {
      if (editingItem) {
        await updateGoodsReceiptNote(editingItem._id, formData);
        toast({ title: "Success", description: "GRN updated successfully." });
      } else {
        await createGoodsReceiptNote(formData);
        // Update status PO menjadi 'received' setelah GRN dibuat
        if (formData.poId) {
          await updatePurchaseOrder(formData.poId, { status: "received" });
        }
        toast({ title: "Success", description: "GRN created successfully." });
      }
    }
    loadData();
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleConvertPRtoPO = async (prId: string) => {
    const pr = purchaseRequests.find((p) => p._id === prId);
    if (!pr || pr.status !== "approved" || pr.convertedToPOId) return;

    // Generate nomor PO
    const poNumber = generateNumber(
      "PO",
      purchaseOrders.map((po) => po.poNumber)
    );

    const poData = {
      poNumber,
      createdFromPRId: pr._id,
      items: pr.items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice: 0,
        totalPrice: 0,
        receivedQuantity: 0,
      })),
      deliveryAddress: "",
      paymentTerms: "NET 30",
      supplierId: "",
      expectedDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      subtotal: 0,
      tax: 0,
      total: 0,
    };
    const newPO = await createPurchaseOrder(poData);
    await updatePurchaseRequest(pr._id, {
      status: "converted",
      convertedToPOId: newPO._id,
    });
    toast({ title: "Success", description: "PR berhasil dikonversi ke PO." });
    loadData();
  };

  const handleProcessGRN = async (grnId: string) => {
    // Update GRN status to processed and update inventory
    await updateGoodsReceiptNote(grnId, { status: "processed" });
    toast({
      title: "Success",
      description: "GRN processed and inventory updated.",
    });
    loadData();
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "draft":
        return "secondary";
      case "submitted":
      case "sent":
        return "default";
      case "approved":
      case "confirmed":
        return "default";
      case "completed":
      case "processed":
        return "default";
      case "rejected":
      case "cancelled":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const handlePrintPR = () => {
    window.print();
  };

  const handlePrintPO = () => {
    window.print();
  };

  const handlePrintGRN = () => {
    window.print();
  };

  const handlePrintPRItem = (pr) => {
    const dapur = dapurs.find((d) => d._id === pr.dapurId);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    let itemsHtml = pr.items
      .map((item) => {
        const product = products.find((p) => p._id === item.productId);
        return `<tr><td>${product?.name || "Unknown"}</td><td>${
          item.quantity
        }</td><td>${item.unit}</td><td>${item.notes || "-"}</td></tr>`;
      })
      .join("");
    printWindow.document.write(`
      <html><head><title>PR - ${pr.prNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .info-section { margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .sign-section { margin-top: 50px; display: flex; justify-content: space-between; }
        .sign-box { text-align: center; width: 30%; }
      </style>
      </head><body>
        <div class="header">
          <h1>PURCHASE REQUEST</h1>
          <h2>${pr.prNumber}</h2>
        </div>
        <div class="info-section">
          <p><strong>Dapur:</strong> ${dapur?.name || "-"}</p>
          <p><strong>Required Date:</strong> ${new Date(
            pr.requiredDate
          ).toLocaleDateString()}</p>
        </div>
        <table>
          <thead>
            <tr><th>Product</th><th>Qty</th><th>Unit</th><th>Notes</th></tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div style="margin-top: 30px;"><strong>Notes:</strong> ${
          pr.notes || "-"
        }</div>
        <div class="sign-section">
          <div class="sign-box">
            <p>Requested By:</p><br><br><p>_________________</p>
          </div>
          <div class="sign-box">
            <p>Approved By:</p><br><br><p>_________________</p>
          </div>
        </div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handlePrintPOItem = (po) => {
    const supplier = suppliers.find((s) => s._id === po.supplierId);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    let itemsHtml = po.items
      .map((item) => {
        const product = products.find((p) => p._id === item.productId);
        return `<tr><td>${product?.name || "Unknown"}</td><td>${
          item.quantity
        }</td><td>${item.unit}</td><td>Rp ${
          item.unitPrice?.toLocaleString() || 0
        }</td><td>Rp ${item.totalPrice?.toLocaleString() || 0}</td></tr>`;
      })
      .join("");
    printWindow.document.write(`
      <html><head><title>PO - ${po.poNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .info-section { margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .total { text-align: right; font-weight: bold; }
        .sign-section { margin-top: 50px; display: flex; justify-content: space-between; }
        .sign-box { text-align: center; width: 30%; }
      </style>
      </head><body>
        <div class="header">
          <h1>PURCHASE ORDER</h1>
          <h2>${po.poNumber}</h2>
        </div>
        <div class="info-section">
          <p><strong>Supplier:</strong> ${supplier?.name || "-"}</p>
          <p><strong>Expected Date:</strong> ${new Date(
            po.expectedDate
          ).toLocaleDateString()}</p>
          <p><strong>Payment Terms:</strong> ${po.paymentTerms}</p>
        </div>
        <table>
          <thead>
            <tr><th>Product</th><th>Qty</th><th>Unit</th><th>Unit Price</th><th>Total</th></tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
          <tfoot>
            <tr class="total"><td colspan="4"><strong>Total:</strong></td><td><strong>Rp ${
              po.total?.toLocaleString() || 0
            }</strong></td></tr>
          </tfoot>
        </table>
        <div class="sign-section">
          <div class="sign-box">
            <p>Prepared By:</p><br><br><p>_________________</p>
          </div>
          <div class="sign-box">
            <p>Approved By:</p><br><br><p>_________________</p>
          </div>
        </div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handlePrintGRNItem = (grn) => {
    const supplier = suppliers.find((s) => s._id === grn.supplierId);
    const warehouse = warehouses.find((w) => w._id === grn.warehouseId);
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    let itemsHtml = grn.items
      .map((item) => {
        const product = products.find((p) => p._id === item.productId);
        return `<tr><td>${product?.name || "Unknown"}</td><td>${
          item.orderedQuantity
        }</td><td>${item.receivedQuantity}</td><td>${item.unit}</td><td>${
          item.condition || "-"
        }</td></tr>`;
      })
      .join("");
    printWindow.document.write(`
      <html><head><title>GRN - ${grn.grnNumber}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; }
        .info-section { margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
        th { background-color: #f2f2f2; }
        .sign-section { margin-top: 50px; display: flex; justify-content: space-between; }
        .sign-box { text-align: center; width: 30%; }
      </style>
      </head><body>
        <div class="header">
          <h1>GOODS RECEIPT NOTE</h1>
          <h2>${grn.grnNumber}</h2>
        </div>
        <div class="info-section">
          <p><strong>Supplier:</strong> ${supplier?.name || "-"}</p>
          <p><strong>Warehouse:</strong> ${warehouse?.name || "-"}</p>
          <p><strong>Receipt Date:</strong> ${new Date(
            grn.receiptDate
          ).toLocaleDateString()}</p>
        </div>
        <table>
          <thead>
            <tr><th>Product</th><th>Ordered</th><th>Received</th><th>Unit</th><th>Condition</th></tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>
        <div class="sign-section">
          <div class="sign-box">
            <p>Received By:</p><br><br><p>_________________</p>
          </div>
          <div class="sign-box">
            <p>Checked By:</p><br><br><p>_________________</p>
          </div>
        </div>
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const handleOpenStatusDialog = (po) => {
    setStatusPOEditing(po);
    setNewStatus(po.status);
    setStatusDialogOpen(true);
  };

  const handleChangeStatus = async (e) => {
    e.preventDefault();
    if (statusPOEditing && newStatus) {
      await updatePurchaseOrder(statusPOEditing._id, { status: newStatus });
      setStatusDialogOpen(false);
      setStatusPOEditing(null);
      loadData();
      toast({ title: "Success", description: "Status PO updated." });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Purchase Management</h2>
        <p className="text-muted-foreground">
          Manage purchase requests, orders, and goods receipts
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="requests">Purchase Requests</TabsTrigger>
          <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
          <TabsTrigger value="receipts">Goods Receipts</TabsTrigger>
        </TabsList>

        <TabsContent value="requests" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Purchase Requests</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Search PR Number..."
                value={searchPR}
                onChange={(e) => setSearchPR(e.target.value)}
                className="w-48"
              />
              <Button
                variant="outline"
                onClick={handlePrintPR}
                title="Print PR"
              >
                <Printer className="mr-2 h-4 w-4" /> Print PR
              </Button>
              <Dialog
                open={isFormOpen && formType === "pr"}
                onOpenChange={setIsFormOpen}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleCreatePR}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create PR
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="max-w-4xl"
                  style={{ maxHeight: "90vh", overflowY: "auto" }}
                >
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Purchase Request
                    </DialogTitle>
                  </DialogHeader>
                  <PurchaseRequestForm
                    item={editingItem}
                    products={products}
                    dapurs={dapurs}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {purchaseRequests
              .filter((pr) =>
                pr.prNumber?.toLowerCase().includes(searchPR.toLowerCase())
              )
              .map((pr) => (
                <Card
                  key={pr._id}
                  className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">{pr.prNumber}</span>
                      </div>
                      <Badge variant={getStatusBadgeVariant(pr.status)}>
                        {pr.status}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1 text-gray-500">
                      From:{" "}
                      {dapurs.find((d) => d._id === pr.dapurId)?.name ||
                        "Unknown Dapur"}
                      {pr.convertedToPOId && (
                        <span className="block text-xs text-green-700 mt-1">
                          Converted to PO:{" "}
                          {purchaseOrders.find(
                            (po) => po._id === pr.convertedToPOId
                          )?.poNumber || pr.convertedToPOId}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                      <div>
                        <span className="text-gray-500">Items</span>
                        <div className="font-medium">{pr.items.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Required Date</span>
                        <div className="font-medium">
                          {new Date(pr.requiredDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Requested By</span>
                        <div className="font-medium">{pr.requestedBy}</div>
                      </div>
                      {pr.notes && (
                        <div className="col-span-2">
                          <span className="text-gray-500">Notes</span>
                          <div className="font-medium">{pr.notes}</div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                    {pr.status === "approved" && !pr.convertedToPOId && (
                      <Button
                        size="sm"
                        onClick={() => handleConvertPRtoPO(pr._id!)}
                      >
                        <Send className="mr-2 h-4 w-4" /> Convert to PO
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditItem(pr, "pr")}
                    >
                      {" "}
                      <Edit className="mr-2 h-4 w-4" /> Edit{" "}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteItem(pr._id!, "pr")}
                    >
                      {" "}
                      <Trash2 className="mr-2 h-4 w-4" /> Delete{" "}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintPRItem(pr)}
                    >
                      {" "}
                      <Printer className="mr-2 h-4 w-4" /> Print{" "}
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="orders" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Purchase Orders</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Search PO Number..."
                value={searchPO}
                onChange={(e) => setSearchPO(e.target.value)}
                className="w-48"
              />
              <Button
                variant="outline"
                onClick={handlePrintPO}
                title="Print PO"
              >
                <Printer className="mr-2 h-4 w-4" /> Print PO
              </Button>
              <Dialog
                open={isFormOpen && formType === "po"}
                onOpenChange={setIsFormOpen}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleCreatePO}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create PO
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="max-w-4xl"
                  style={{ maxHeight: "90vh", overflowY: "auto" }}
                >
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Purchase Order
                    </DialogTitle>
                  </DialogHeader>
                  <PurchaseOrderForm
                    item={editingItem}
                    products={products}
                    suppliers={suppliers}
                    purchaseRequests={purchaseRequests}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {purchaseOrders
              .filter((po) =>
                po.poNumber?.toLowerCase().includes(searchPO.toLowerCase())
              )
              .map((po) => (
                <Card
                  key={po._id}
                  className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">{po.poNumber}</span>
                      </div>
                      <Badge variant={getStatusBadgeVariant(po.status)}>
                        {po.status}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1 text-gray-500">
                      To:{" "}
                      {suppliers.find((s) => s._id === po.supplierId)?.name ||
                        "Unknown Supplier"}
                      {po.createdFromPRId && (
                        <span className="block text-xs text-blue-700 mt-1">
                          Reference PR:{" "}
                          {purchaseRequests.find(
                            (pr) => pr._id === po.createdFromPRId
                          )?.prNumber || po.createdFromPRId}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                      <div>
                        <span className="text-gray-500">Items</span>
                        <div className="font-medium">{po.items.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Total</span>
                        <div className="font-medium">
                          Rp {po.total.toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Expected</span>
                        <div className="font-medium">
                          {new Date(po.expectedDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Payment Terms</span>
                        <div className="font-medium">{po.paymentTerms}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Order Date</span>
                        <div className="font-medium">
                          {new Date(po.orderDate).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleOpenStatusDialog(po)}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Change Status
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditItem(po, "po")}
                    >
                      {" "}
                      <Edit className="mr-2 h-4 w-4" /> Edit{" "}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteItem(po._id!, "po")}
                    >
                      {" "}
                      <Trash2 className="mr-2 h-4 w-4" /> Delete{" "}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintPOItem(po)}
                    >
                      {" "}
                      <Printer className="mr-2 h-4 w-4" /> Print{" "}
                    </Button>
                  </div>
                </Card>
              ))}
          </div>

          <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
            <DialogContent
              className="max-w-md"
              style={{ maxHeight: "90vh", overflowY: "auto" }}
            >
              <DialogHeader>
                <DialogTitle>Change PO Status</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleChangeStatus} className="space-y-4">
                <Label>Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="sent">Sent</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="received">Received</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2 justify-end">
                  <Button type="submit">Update Status</Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStatusDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </TabsContent>

        <TabsContent value="receipts" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Goods Receipt Notes</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Search GRN Number..."
                value={searchGRN}
                onChange={(e) => setSearchGRN(e.target.value)}
                className="w-48"
              />
              <Button
                variant="outline"
                onClick={handlePrintGRN}
                title="Print GRN"
              >
                <Printer className="mr-2 h-4 w-4" /> Print GRN
              </Button>
              <Dialog
                open={isFormOpen && formType === "grn"}
                onOpenChange={setIsFormOpen}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleCreateGRN}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create GRN
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="max-w-4xl"
                  style={{ maxHeight: "90vh", overflowY: "auto" }}
                >
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Goods Receipt Note
                    </DialogTitle>
                  </DialogHeader>
                  <GoodsReceiptForm
                    item={editingItem}
                    purchaseOrders={purchaseOrders}
                    suppliers={suppliers}
                    warehouses={warehouses}
                    products={products}
                    goodsReceipts={goodsReceipts}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {goodsReceipts
              .filter((grn) =>
                grn.grnNumber?.toLowerCase().includes(searchGRN.toLowerCase())
              )
              .map((grn) => (
                <Card
                  key={grn._id}
                  className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">
                          {grn.grnNumber}
                        </span>
                      </div>
                      <Badge variant={getStatusBadgeVariant(grn.status)}>
                        {grn.status}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1 text-gray-500">
                      From:{" "}
                      {suppliers.find((s) => s._id === grn.supplierId)?.name ||
                        "Unknown Supplier"}
                      <span className="block">
                        Warehouse:{" "}
                        {warehouses.find((w) => w._id === grn.warehouseId)
                          ?.name || "Unknown"}
                      </span>
                      {grn.poId && (
                        <span className="block text-xs text-blue-700 mt-1">
                          Reference PO:{" "}
                          {purchaseOrders.find((po) => po._id === grn.poId)
                            ?.poNumber || grn.poId}
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                      <div>
                        <span className="text-gray-500">Items</span>
                        <div className="font-medium">{grn.items.length}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Receipt Date</span>
                        <div className="font-medium">
                          {new Date(grn.receiptDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Received By</span>
                        <div className="font-medium">{grn.receivedBy}</div>
                      </div>
                    </div>
                  </CardContent>
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                    {grn.status === "completed" && (
                      <Button
                        size="sm"
                        onClick={() => handleProcessGRN(grn._id!)}
                      >
                        <AlertCircle className="mr-2 h-4 w-4" /> Process &
                        Update Inventory
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditItem(grn, "grn")}
                    >
                      {" "}
                      <Edit className="mr-2 h-4 w-4" /> Edit{" "}
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteItem(grn._id!, "grn")}
                    >
                      {" "}
                      <Trash2 className="mr-2 h-4 w-4" /> Delete{" "}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintGRNItem(grn)}
                    >
                      {" "}
                      <Printer className="mr-2 h-4 w-4" /> Print{" "}
                    </Button>
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Form components with complete CRUD functionality
const PurchaseRequestForm = ({
  item,
  products,
  dapurs,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    dapurId: item?.dapurId || "",
    requiredDate: item?.requiredDate
      ? new Date(item.requiredDate).toISOString().split("T")[0]
      : "",
    items: item?.items || [{ productId: "", quantity: 0, unit: "", notes: "" }],
    notes: item?.notes || "",
    status: item?.status || "draft",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      requiredDate: new Date(formData.requiredDate),
    });
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { productId: "", quantity: 0, unit: "", notes: "" },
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
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Dapur *</Label>
          <Select
            value={formData.dapurId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, dapurId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select dapur" />
            </SelectTrigger>
            <SelectContent>
              {dapurs.map((dapur: Dapur) => (
                <SelectItem key={dapur._id} value={dapur._id!}>
                  {dapur.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
          {formData.items.map((item: any, index: number) => (
            <div key={index} className="grid grid-cols-5 gap-2 items-end">
              <div>
                <Label>Product</Label>
                <Select
                  value={item.productId}
                  onValueChange={(value) => {
                    const product = products.find((p) => p._id === value);
                    updateItem(index, "productId", value);
                    updateItem(index, "unit", product?.unit || "");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product: Product) => (
                      <SelectItem key={product._id} value={product._id!}>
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
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseFloat(e.target.value))
                  }
                />
              </div>

              <div>
                <Label>Unit</Label>
                <Input
                  value={item.unit}
                  onChange={(e) => updateItem(index, "unit", e.target.value)}
                />
              </div>

              <div>
                <Label>Notes</Label>
                <Input
                  value={item.notes}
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
          ))}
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
  products,
  suppliers,
  purchaseRequests,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    supplierId: item?.supplierId || "",
    orderDate: item?.orderDate
      ? new Date(item.orderDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    expectedDate: item?.expectedDate
      ? new Date(item.expectedDate).toISOString().split("T")[0]
      : "",
    items: item?.items || [
      {
        productId: "",
        quantity: 0,
        unit: "",
        unitPrice: 0,
        totalPrice: 0,
        receivedQuantity: 0,
      },
    ],
    paymentTerms: item?.paymentTerms || "NET 30",
    deliveryAddress: item?.deliveryAddress || "",
    createdFromPRId: item?.createdFromPRId || "",
    taxPercent: item?.taxPercent ?? 0,
  });

  const handlePRChange = (prId: string) => {
    const pr = purchaseRequests.find((p: any) => p._id === prId);
    if (pr) {
      setFormData((prev) => ({
        ...prev,
        createdFromPRId: prId,
        items: pr.items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: 0,
          totalPrice: 0,
          receivedQuantity: 0,
        })),
      }));
    }
  };

  const calculateTotals = () => {
    const subtotal = formData.items.reduce(
      (sum: number, item: any) => sum + item.totalPrice,
      0
    );
    const taxPercent = Number(formData.taxPercent) || 0;
    const tax = Math.round(subtotal * (taxPercent / 100));
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subtotal, tax, total } = calculateTotals();
    onSubmit({
      ...formData,
      orderDate: new Date(formData.orderDate),
      expectedDate: new Date(formData.expectedDate),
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
          quantity: 0,
          unit: "",
          unitPrice: 0,
          totalPrice: 0,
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
      items: prev.items.map((item, i) => {
        if (i === index) {
          const newItem = { ...item, [field]: value };
          if (field === "quantity" || field === "unitPrice") {
            newItem.totalPrice = newItem.quantity * newItem.unitPrice;
          }
          return newItem;
        }
        return item;
      }),
    }));
  };

  const { subtotal, tax, total } = calculateTotals();

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Referensi PR (Approved)</Label>
          <Select
            value={formData.createdFromPRId}
            onValueChange={handlePRChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih PR sebagai referensi" />
            </SelectTrigger>
            <SelectContent>
              {purchaseRequests.filter(
                (pr: any) => pr.status === "approved" && !pr.convertedToPOId
              ).length === 0 ? (
                <SelectItem disabled value="none">
                  Tidak ada PR yang bisa direferensikan
                </SelectItem>
              ) : (
                purchaseRequests
                  .filter(
                    (pr: any) => pr.status === "approved" && !pr.convertedToPOId
                  )
                  .map((pr: any) => (
                    <SelectItem key={pr._id} value={pr._id}>
                      {pr.prNumber}
                    </SelectItem>
                  ))
              )}
            </SelectContent>
          </Select>
          {formData.createdFromPRId && (
            <div className="mt-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs flex flex-col gap-1">
                <span className="font-semibold text-blue-900">PR Number:</span>{" "}
                {purchaseRequests.find(
                  (pr) => pr._id === formData.createdFromPRId
                )?.prNumber || formData.createdFromPRId}
              </div>
            </div>
          )}
        </div>
        <div>
          <Label>Supplier *</Label>
          <Select
            value={formData.supplierId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, supplierId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select supplier" />
            </SelectTrigger>
            <SelectContent>
              {suppliers.map((supplier: Supplier) => (
                <SelectItem key={supplier._id} value={supplier._id!}>
                  {supplier.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Expected Date *</Label>
          <Input
            type="date"
            value={formData.expectedDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, expectedDate: e.target.value }))
            }
            required
          />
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
          {formData.items.map((item: any, index: number) => (
            <div key={index} className="grid grid-cols-6 gap-2 items-end">
              <div>
                <Label>Product</Label>
                <Select
                  value={item.productId}
                  onValueChange={(value) => {
                    const product = products.find((p) => p._id === value);
                    updateItem(index, "productId", value);
                    updateItem(index, "unit", product?.unit || "");
                    updateItem(index, "unitPrice", product?.price || 0);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select product" />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product: Product) => (
                      <SelectItem key={product._id} value={product._id!}>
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
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseFloat(e.target.value))
                  }
                />
              </div>

              <div>
                <Label>Unit</Label>
                <Input
                  value={item.unit}
                  onChange={(e) => updateItem(index, "unit", e.target.value)}
                />
              </div>

              <div>
                <Label>Unit Price</Label>
                <Input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(index, "unitPrice", parseFloat(e.target.value))
                  }
                />
              </div>

              <div>
                <Label>Total</Label>
                <Input
                  type="number"
                  value={item.totalPrice}
                  readOnly
                  className="bg-gray-100"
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
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Payment Terms</Label>
          <Input
            value={formData.paymentTerms}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, paymentTerms: e.target.value }))
            }
          />
        </div>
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
      </div>

      <div className="bg-muted p-4 rounded-lg">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Subtotal</Label>
            <p className="font-semibold">Rp {subtotal.toLocaleString()}</p>
          </div>
          <div>
            <Label>Tax (%)</Label>
            <Input
              type="number"
              value={formData.taxPercent}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  taxPercent:
                    e.target.value === ""
                      ? 0
                      : Math.max(0, Math.min(100, Number(e.target.value))),
                }))
              }
              min={0}
              max={100}
              step={1}
            />
            <div className="text-xs text-gray-500 mt-1">
              Tax: Rp {tax.toLocaleString()}
            </div>
          </div>
          <div>
            <Label>Total</Label>
            <p className="font-semibold text-lg">Rp {total.toLocaleString()}</p>
          </div>
        </div>
      </div>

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
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    grnNumber: item?.grnNumber || "",
    poId: item?.poId || "",
    supplierId: item?.supplierId || "",
    warehouseId: item?.warehouseId || "",
    items: item?.items || [],
    supplierDeliveryNote: item?.supplierDeliveryNote || "",
    receivedBy: item?.receivedBy || "",
    receiptDate: item?.receiptDate
      ? new Date(item.receiptDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    status: item?.status || "draft",
  });
  const [error, setError] = useState("");

  // Fungsi generate nomor GRN unik
  function generateGRNNumber(existingNumbers: string[] = []) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const base = `GRN-${year}${month}-`;
    const nums = (existingNumbers || [])
      .filter((num) => typeof num === "string" && num.startsWith(base))
      .map((num) => parseInt(num.replace(base, ""), 10))
      .filter((n) => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 0) + 1;
    return `${base}${String(next).padStart(3, "0")}`;
  }

  const handlePOChange = (poId: string) => {
    const po = purchaseOrders.find((p) => p._id === poId);
    if (po) {
      setFormData((prev) => ({
        ...prev,
        poId,
        supplierId: po.supplierId,
        items: po.items.map((item) => ({
          productId: item.productId,
          orderedQuantity: item.quantity,
          receivedQuantity: 0,
          unit: item.unit,
          batchNumber: "",
          expiryDate: "",
          condition: "good" as const,
          notes: "",
        })),
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.poId) {
      setError("Purchase Order harus dipilih");
      return;
    }
    setError("");
    let grnNumber = formData.grnNumber;
    if (!grnNumber) {
      const existingNumbers = goodsReceipts.map((grn) => grn.grnNumber);
      grnNumber = generateGRNNumber(existingNumbers);
    }
    onSubmit({
      ...formData,
      grnNumber,
      receiptDate: new Date(formData.receiptDate),
      items: formData.items.map((item) => ({
        ...item,
        expiryDate: item.expiryDate ? new Date(item.expiryDate) : undefined,
      })),
    });
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>GRN Number</Label>
          <Input
            value={formData.grnNumber}
            readOnly
            className="bg-gray-100 cursor-not-allowed"
            placeholder="Auto-generate saat create"
          />
        </div>
        <div>
          <Label>Purchase Order *</Label>
          <Select value={formData.poId} onValueChange={handlePOChange}>
            <SelectTrigger>
              <SelectValue placeholder="Select PO" />
            </SelectTrigger>
            <SelectContent>
              {purchaseOrders.filter(
                (po) => po.status === "confirmed" || po.status === "sent"
              ).length === 0 ? (
                <SelectItem disabled value="none">
                  Tidak ada PO tersedia
                </SelectItem>
              ) : (
                purchaseOrders
                  .filter(
                    (po) => po.status === "confirmed" || po.status === "sent"
                  )
                  .map((po: PurchaseOrder) => (
                    <SelectItem key={po._id} value={po._id!}>
                      {po.poNumber}
                    </SelectItem>
                  ))
              )}
            </SelectContent>
          </Select>
          {formData.poId && (
            <div className="mt-2">
              <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs flex flex-col gap-1">
                <div>
                  <span className="font-semibold text-blue-900">
                    PO Number:
                  </span>{" "}
                  {
                    purchaseOrders.find((po) => po._id === formData.poId)
                      ?.poNumber
                  }
                </div>
              </div>
            </div>
          )}
          {error && <div className="text-red-500 text-xs mt-1">{error}</div>}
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
              {warehouses.map((warehouse: Warehouse) => (
                <SelectItem key={warehouse._id} value={warehouse._id!}>
                  {warehouse.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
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
          <Label>Status</Label>
          <Select
            value={formData.status}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, status: value }))
            }
            disabled={formData.status === "processed"}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="processed">Processed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Received By *</Label>
          <Input
            value={formData.receivedBy}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, receivedBy: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Supplier Delivery Note</Label>
        <Input
          value={formData.supplierDeliveryNote}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              supplierDeliveryNote: e.target.value,
            }))
          }
        />
      </div>

      <div>
        <Label>Items</Label>
        <div className="space-y-3">
          {formData.items.map((item: any, index: number) => {
            const product = products.find((p) => p._id === item.productId);
            return (
              <div
                key={index}
                className="grid grid-cols-7 gap-2 items-end p-3 bg-muted rounded-lg"
              >
                <div>
                  <Label>Product</Label>
                  <p className="text-sm font-medium">{product?.name}</p>
                </div>
                <div>
                  <Label>Ordered</Label>
                  <p className="text-sm">
                    {item.orderedQuantity} {item.unit}
                  </p>
                </div>
                <div>
                  <Label>Received</Label>
                  <Input
                    type="number"
                    value={item.receivedQuantity}
                    onChange={(e) =>
                      updateItem(
                        index,
                        "receivedQuantity",
                        parseFloat(e.target.value)
                      )
                    }
                  />
                </div>
                <div>
                  <Label>Condition</Label>
                  <Select
                    value={item.condition}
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
                <div>
                  <Label>Batch Number</Label>
                  <Input
                    value={item.batchNumber}
                    onChange={(e) =>
                      updateItem(index, "batchNumber", e.target.value)
                    }
                  />
                </div>
                <div>
                  <Label>Expiry Date</Label>
                  <Input
                    type="date"
                    value={item.expiryDate}
                    onChange={(e) =>
                      updateItem(index, "expiryDate", e.target.value)
                    }
                  />
                </div>
                <div>
                  <Label>Notes</Label>
                  <Input
                    value={item.notes}
                    onChange={(e) => updateItem(index, "notes", e.target.value)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Goods Receipt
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
