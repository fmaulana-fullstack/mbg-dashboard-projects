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
  Printer,
  Eye,
  QrCode,
} from "lucide-react";
import { toast, useToast } from "@/hooks/use-toast";
import {
  getSalesOrders,
  createSalesOrder,
  updateSalesOrder,
  deleteSalesOrder,
} from "@/services/salesOrderService";
import {
  getDeliveryNotes,
  createDeliveryNote,
  updateDeliveryNote,
  deleteDeliveryNote,
  updateDeliveryNoteInventory,
  setDeliveryNoteDelivered,
} from "@/services/deliveryNoteService";
import { getProducts } from "@/services/productService";
import { getSekolahs } from "@/services/sekolahService";
import { getDapurs } from "@/services/dapurService";
import { getYayasans } from "@/services/yayasanService";
import QRCode from "react-qr-code";
import { getWarehouses } from "@/services/warehouseService";

export const getCustomerName = (
  entityId: string,
  entityType: string,
  sekolahList: any[],
  dapurList: any[],
  yayasanList: any[]
) => {
  if (!entityId || !entityType) return "Unknown";

  let entity;
  switch (entityType.toLowerCase()) {
    case "sekolah":
      entity = sekolahList.find((s) => s._id === entityId);
      return entity?.name || "Unknown Sekolah";
    case "dapur":
      entity = dapurList.find((d) => d._id === entityId);
      return entity?.name || "Unknown Dapur";
    case "yayasan":
      entity = yayasanList.find((y) => y._id === entityId);
      return entity?.name || "Unknown Yayasan";
    default:
      return "Unknown Entity Type";
  }
};

const SalesModule = () => {
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [deliveryNotes, setDeliveryNotes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [sekolahList, setSekolahList] = useState<any[]>([]);
  const [dapurList, setDapurList] = useState<any[]>([]);
  const [yayasanList, setYayasanList] = useState<any[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("so");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusItemEditing, setStatusItemEditing] = useState<any>(null);
  const [newStatus, setNewStatus] = useState("");
  const { toast } = useToast();
  const [soSearch, setSoSearch] = useState("");
  const [dnSearch, setDnSearch] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [so, dn, prod, sekolah, dapur, yayasan, wh] = await Promise.all([
        getSalesOrders(),
        getDeliveryNotes(),
        getProducts(),
        getSekolahs(),
        getDapurs(),
        getYayasans(),
        getWarehouses(),
      ]);
      setSalesOrders(so);
      setDeliveryNotes(dn);
      setProducts(prod);
      setSekolahList(sekolah);
      setDapurList(dapur);
      setYayasanList(yayasan);
      setWarehouses(wh);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const generateNumber = async (type: string) => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");

    // Get the latest number for this month
    const items = type === "SO" ? salesOrders : deliveryNotes;
    const currentMonthItems = items.filter((item) => {
      const itemDate = new Date(item.createdAt);
      return (
        itemDate.getFullYear() === year &&
        itemDate.getMonth() === new Date().getMonth()
      );
    });

    const latestNumber = currentMonthItems.reduce((max, item) => {
      const num = parseInt(
        item[type === "SO" ? "soNumber" : "dnNumber"].split("-")[2]
      );
      return num > max ? num : max;
    }, 0);

    const nextNumber = String(latestNumber + 1).padStart(3, "0");
    return `${type}-${year}${month}-${nextNumber}`;
  };

  const generateQRCode = () => {
    return "QR" + Date.now().toString();
  };

  const handleCreateItem = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    try {
      if (activeTab === "so") {
        await deleteSalesOrder(id);
      } else {
        await deleteDeliveryNote(id);
      }
      await loadData();
      toast({
        title: "Success",
        description: "Item deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting item:", error);
      toast({
        title: "Error",
        description: "Failed to delete item. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (formData: any) => {
    try {
      if (editingItem) {
        if (activeTab === "so") {
          await updateSalesOrder(editingItem._id, formData);
        } else {
          await updateDeliveryNote(editingItem._id, formData);
        }
        toast({
          title: "Success",
          description: "Item updated successfully.",
        });
      } else {
        if (activeTab === "so") {
          const soNumber = await generateNumber("SO");
          const newData = {
            ...formData,
            soNumber,
            status: "draft",
          };
          await createSalesOrder(newData);
        } else {
          const dnNumber = await generateNumber("DN");
          const newData = {
            ...formData,
            dnNumber,
            status: "draft",
            qrCode: generateQRCode(),
          };
          await createDeliveryNote(newData);
        }
        toast({
          title: "Success",
          description: "Item created successfully.",
        });
      }
      await loadData();
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error submitting form:", error);
      toast({
        title: "Error",
        description: "Failed to save item. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintItem = (item: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    let content = "";
    if (activeTab === "so") {
      content = generateSOPrintContent(item);
    } else if (activeTab === "dn") {
      content = generateDNPrintContent(item);
    }

    printWindow.document.write(content);
    printWindow.document.close();
    printWindow.print();
  };

  const generateSOPrintContent = (so: any) => {
    const customerName = getCustomerName(
      so.entityId,
      so.entityType,
      sekolahList,
      dapurList,
      yayasanList
    );
    return `
      <html>
        <head>
          <title>Sales Order - ${so.soNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .info-section { margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .total { text-align: right; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>SALES ORDER</h1>
            <h2>${so.soNumber}</h2>
          </div>
          
          <div class="info-section">
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Customer Type:</strong> ${so.entityType}</p>
            <p><strong>Order Date:</strong> ${new Date(
              so.orderDate
            ).toLocaleDateString()}</p>
            <p><strong>Delivery Date:</strong> ${new Date(
              so.deliveryDate
            ).toLocaleDateString()}</p>
            <p><strong>Status:</strong> ${so.status}</p>
            <p><strong>Delivery Address:</strong> ${so.deliveryAddress}</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Unit Price</th>
                <th>Total Price</th>
              </tr>
            </thead>
            <tbody>
              ${so.items
                .map((item: any) => {
                  const product = products.find(
                    (p) => p._id === item.productId
                  );
                  return `
                  <tr>
                    <td>${product?.name || "Unknown Product"}</td>
                    <td>${item.quantity}</td>
                    <td>${item.unit}</td>
                    <td>Rp ${item.unitPrice.toLocaleString()}</td>
                    <td>Rp ${item.totalPrice.toLocaleString()}</td>
                  </tr>
                `;
                })
                .join("")}
              <tr class="total">
                <td colspan="4"><strong>Subtotal:</strong></td>
                <td><strong>Rp ${so.subtotal.toLocaleString()}</strong></td>
              </tr>
              <tr class="total">
                <td colspan="4"><strong>Tax (10%):</strong></td>
                <td><strong>Rp ${so.tax.toLocaleString()}</strong></td>
              </tr>
              <tr class="total">
                <td colspan="4"><strong>Total:</strong></td>
                <td><strong>Rp ${so.total.toLocaleString()}</strong></td>
              </tr>
            </tbody>
          </table>

          <div style="margin-top: 50px; display: flex; justify-content: space-between;">
            <div>
              <p>Prepared By:</p>
              <br><br>
              <p>_________________</p>
              <p>Sales Team</p>
            </div>
            <div>
              <p>Approved By:</p>
              <br><br>
              <p>_________________</p>
              <p>Manager</p>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const generateDNPrintContent = (dn: any) => {
    const so = salesOrders.find((s) => s._id === dn.soId);
    const customerName = so
      ? getCustomerName(
          so.entityId,
          so.entityType,
          sekolahList,
          dapurList,
          yayasanList
        )
      : "Unknown";
    return `
      <html>
        <head>
          <title>Delivery Note - ${dn.dnNumber}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .info-section { margin-bottom: 20px; }
            .qr-section { text-align: center; margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>DELIVERY NOTE</h1>
            <h2>${dn.dnNumber}</h2>
          </div>
          
          <div class="info-section">
            <p><strong>SO Number:</strong> ${so?.soNumber || "Unknown"}</p>
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Customer Type:</strong> ${
              so?.entityType || "Unknown"
            }</p>
            <p><strong>Delivery Date:</strong> ${new Date(
              dn.deliveryDate
            ).toLocaleDateString()}</p>
            <p><strong>Status:</strong> ${dn.status}</p>
            <p><strong>Driver:</strong> ${dn.driverName} (${dn.driverId})</p>
            <p><strong>Vehicle:</strong> ${dn.vehicleNumber}</p>
          </div>

          <div class="qr-section">
            <p><strong>QR Code for Tracking:</strong></p>
            <p style="font-size: 24px; border: 2px solid #000; padding: 10px; display: inline-block;">
              ${dn.qrCode}
            </p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Ordered Qty</th>
                <th>Delivered Qty</th>
                <th>Unit</th>
                <th>Batch Number</th>
              </tr>
            </thead>
            <tbody>
              ${dn.items
                .map((item: any) => {
                  const product = products.find(
                    (p) => p._id === item.productId
                  );
                  const soItem = so?.items.find(
                    (i: any) => i.productId === item.productId
                  );
                  return `
                  <tr>
                    <td>${product?.name || "Unknown Product"}</td>
                    <td>${soItem?.quantity || 0}</td>
                    <td>${item.deliveredQuantity}</td>
                    <td>${item.unit}</td>
                    <td>${item.batchNumber || "-"}</td>
                  </tr>
                `;
                })
                .join("")}
            </tbody>
          </table>

          <div style="margin-top: 30px;">
            <p><strong>Notes:</strong> ${dn.notes || "-"}</p>
          </div>

          <div style="margin-top: 50px; display: flex; justify-content: space-between;">
            <div>
              <p>Delivered By:</p>
              <br><br>
              <p>_________________</p>
              <p>${dn.driverName}</p>
            </div>
            <div>
              <p>Received By:</p>
              <br><br>
              <p>_________________</p>
              <p>Customer Representative</p>
            </div>
          </div>

          <div style="margin-top: 30px; text-align: center;">
            <p><strong>Scan QR Code: ${dn.qrCode}</strong></p>
          </div>
        </body>
      </html>
    `;
  };

  const handleOpenStatusDialog = (item: any) => {
    setStatusItemEditing(item);
    setNewStatus(item.status);
    setStatusDialogOpen(true);
  };

  const handleChangeStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (statusItemEditing && newStatus) {
      try {
        if (activeTab === "so") {
          // Reset deliveredQuantity when status is changed to confirmed
          const updatedData = {
            ...statusItemEditing,
            status: newStatus,
            items: statusItemEditing.items.map((item: any) => ({
              ...item,
              deliveredQuantity:
                newStatus === "confirmed" ? 0 : item.deliveredQuantity,
            })),
          };
          await updateSalesOrder(statusItemEditing._id, updatedData);
        } else {
          // Update DN status
          await updateDeliveryNote(statusItemEditing._id, {
            status: newStatus,
          });

          // If DN status is in-progress, update SO status to completed
          if (newStatus === "in-progress") {
            const so = salesOrders.find(
              (s) => s._id === statusItemEditing.soId
            );
            if (so) {
              await updateSalesOrder(so._id, {
                ...so,
                status: "completed",
              });
            }
          }
        }
        setStatusDialogOpen(false);
        setStatusItemEditing(null);
        await loadData();
        toast({
          title: "Success",
          description: `Status ${activeTab === "so" ? "SO" : "DN"} updated.`,
        });
      } catch (error) {
        console.error("Error updating status:", error);
        toast({
          title: "Error",
          description: "Failed to update status. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "delivered":
        return "bg-green-100 text-green-800 border-green-200";
      case "in-progress":
      case "preparing":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      case "draft":
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleUpdateInventory = async (note: any) => {
    try {
      await updateDeliveryNoteInventory(note._id);
      await loadData();
      toast({
        title: "Success",
        description: "Inventory updated. Please confirm delivery.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update inventory. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSetDelivered = async (note: any) => {
    try {
      await setDeliveryNoteDelivered(note._id);
      await loadData();
      toast({
        title: "Success",
        description: "Status updated to delivered.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to set delivered. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Sales & Delivery Management</h2>
        <p className="text-muted-foreground">
          Manage sales orders and delivery notes.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="so">Sales Orders</TabsTrigger>
          <TabsTrigger value="dn">Delivery Notes</TabsTrigger>
        </TabsList>

        <TabsContent value="so" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Sales Orders</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Search SO Number..."
                value={soSearch}
                onChange={(e) => setSoSearch(e.target.value)}
                className="w-48"
              />
              <Dialog
                open={isFormOpen && activeTab === "so"}
                onOpenChange={setIsFormOpen}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleCreateItem}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Sales Order
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="max-w-4xl overflow-y-auto"
                  style={{ maxHeight: "80vh" }}
                >
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Sales Order
                    </DialogTitle>
                  </DialogHeader>
                  <SOForm
                    item={editingItem}
                    products={products}
                    sekolahList={sekolahList}
                    dapurList={dapurList}
                    yayasanList={yayasanList}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {salesOrders
              .filter((order) =>
                order.soNumber?.toLowerCase().includes(soSearch.toLowerCase())
              )
              .map((order) => (
                <SalesOrderCard
                  key={order._id}
                  order={order}
                  sekolahList={sekolahList}
                  dapurList={dapurList}
                  yayasanList={yayasanList}
                  onPrint={handlePrintItem}
                  onEdit={handleEditItem}
                  onDelete={handleDeleteItem}
                  onStatusChange={handleOpenStatusDialog}
                  getStatusBadgeClass={getStatusBadgeClass}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="dn" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Delivery Notes</h3>
            <div className="flex gap-2">
              <Input
                placeholder="Search DN Number..."
                value={dnSearch}
                onChange={(e) => setDnSearch(e.target.value)}
                className="w-48"
              />
              <Dialog
                open={isFormOpen && activeTab === "dn"}
                onOpenChange={setIsFormOpen}
              >
                <DialogTrigger asChild>
                  <Button onClick={handleCreateItem}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Delivery Note
                  </Button>
                </DialogTrigger>
                <DialogContent
                  className="max-w-4xl overflow-y-auto"
                  style={{ maxHeight: "80vh" }}
                >
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Delivery Note
                    </DialogTitle>
                  </DialogHeader>
                  <DNForm
                    item={editingItem}
                    products={products}
                    salesOrders={salesOrders}
                    deliveryNotes={deliveryNotes}
                    sekolahList={sekolahList}
                    dapurList={dapurList}
                    yayasanList={yayasanList}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                    updateSalesOrder={updateSalesOrder}
                    warehouses={warehouses}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {deliveryNotes
              .filter((note) =>
                note.dnNumber?.toLowerCase().includes(dnSearch.toLowerCase())
              )
              .map((note) => (
                <Card
                  key={note._id}
                  className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">
                          {note.dnNumber}
                        </span>
                      </div>
                      <Badge className={getStatusBadgeClass(note.status)}>
                        {note.status}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1 text-gray-500">
                      Sales Order:{" "}
                      {salesOrders.find((s) => s._id === note.soId)?.soNumber}
                      <br />
                      Warehouse:{" "}
                      {warehouses.find((w) => w._id === note.warehouseId)
                        ?.name || "-"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                      <div>
                        <span className="text-gray-500">Delivery Date</span>
                        <div className="font-medium">
                          {new Date(note.deliveryDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Driver</span>
                        <div className="font-medium">
                          {note.driverName} ({note.driverId})
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Vehicle</span>
                        <div className="font-medium">{note.vehicleNumber}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Items</span>
                        <div className="font-medium">
                          {note.items.length} item(s)
                        </div>
                      </div>
                      {note.qrCode && (
                        <div className="col-span-2 flex items-center gap-2 mt-2">
                          <QrCode className="h-5 w-5 text-primary" />
                          <span className="text-sm font-mono">
                            {note.qrCode}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePrintItem(note)}
                    >
                      <Printer className="mr-2 h-4 w-4" /> Print
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenStatusDialog(note)}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Change Status
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditItem(note)}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteItem(note._id!)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                    {note.status === "in-progress" &&
                      !note.inventoryUpdated && (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleUpdateInventory(note)}
                        >
                          Update Inventory
                        </Button>
                      )}
                    {note.status === "in-progress" && note.inventoryUpdated && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleSetDelivered(note)}
                      >
                        Barang Terkirim
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Change {activeTab === "so" ? "SO" : "DN"} Status
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleChangeStatus} className="space-y-4">
            <Label>Status</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {activeTab === "so" ? (
                  <>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                  </>
                )}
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
    </div>
  );
};

// SO Form Component
const SOForm = ({
  item,
  products,
  sekolahList,
  dapurList,
  yayasanList,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    entityId: item?.entityId || "",
    entityType: item?.entityType || "sekolah",
    orderDate: item?.orderDate
      ? new Date(item.orderDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    deliveryDate: item?.deliveryDate
      ? new Date(item.deliveryDate).toISOString().split("T")[0]
      : "",
    deliveryAddress: item?.deliveryAddress || "",
    items: item?.items || [
      { productId: "", quantity: 0, unit: "", unitPrice: 0, totalPrice: 0 },
    ],
    taxPercent: typeof item?.taxPercent === "number" ? item.taxPercent : 10,
    discountType: item?.discountType || "percent", // 'percent' or 'nominal'
    discountValue:
      typeof item?.discountValue === "number" ? item.discountValue : 0,
  });

  const getEntityList = () => {
    switch (formData.entityType) {
      case "sekolah":
        return sekolahList;
      case "dapur":
        return dapurList;
      case "yayasan":
        return yayasanList;
      default:
        return [];
    }
  };

  const calculateTotals = () => {
    const subtotal = formData.items.reduce(
      (sum: number, item: any) => sum + item.totalPrice,
      0
    );
    // Diskon
    let discount = 0;
    if (formData.discountType === "percent") {
      discount = subtotal * (formData.discountValue / 100);
    } else {
      discount = formData.discountValue;
    }
    const afterDiscount = subtotal - discount;
    // Pajak
    const tax = afterDiscount * (formData.taxPercent / 100);
    return {
      subtotal,
      discount,
      afterDiscount,
      tax,
      total: afterDiscount + tax,
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subtotal, discount, afterDiscount, tax, total } = calculateTotals();
    onSubmit({
      ...formData,
      subtotal,
      discount,
      afterDiscount,
      tax,
      total,
    });
  };

  const updateEntityType = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      entityType: value,
      entityId: "",
    }));
  };

  const updateEntityId = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      entityId: value,
    }));
  };

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { productId: "", quantity: 0, unit: "", unitPrice: 0, totalPrice: 0 },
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
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };

      // Auto-fill product details when product is selected
      if (field === "productId") {
        const product = products.find((p: any) => p._id === value);
        if (product) {
          newItems[index] = {
            ...newItems[index],
            unit: product.unit,
            unitPrice: product.price || 0,
          };
        }
      }

      // Recalculate total price for the item
      if (field === "quantity" || field === "unitPrice") {
        newItems[index].totalPrice =
          newItems[index].quantity * newItems[index].unitPrice;
      }

      return { ...prev, items: newItems };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Entity Type *</Label>
          <Select value={formData.entityType} onValueChange={updateEntityType}>
            <SelectTrigger>
              <SelectValue placeholder="Select entity type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="sekolah">Sekolah</SelectItem>
              <SelectItem value="dapur">Dapur</SelectItem>
              <SelectItem value="yayasan">Yayasan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Entity *</Label>
          <Select value={formData.entityId} onValueChange={updateEntityId}>
            <SelectTrigger>
              <SelectValue placeholder="Select entity" />
            </SelectTrigger>
            <SelectContent>
              {getEntityList().map((entity: any) => (
                <SelectItem key={entity._id} value={entity._id}>
                  {entity.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Delivery Address *</Label>
          <Input
            value={formData.deliveryAddress}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                deliveryAddress: e.target.value,
              }))
            }
            required
          />
        </div>

        <div>
          <Label>Order Date *</Label>
          <Input
            type="date"
            value={formData.orderDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, orderDate: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label>Delivery Date *</Label>
          <Input
            type="date"
            value={formData.deliveryDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, deliveryDate: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Items *</Label>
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
                  onValueChange={(value) =>
                    updateItem(index, "productId", value)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Product" />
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
                  type="number"
                  value={item.quantity}
                  onChange={(e) =>
                    updateItem(index, "quantity", parseInt(e.target.value))
                  }
                />
              </div>

              <div>
                <Label>Unit</Label>
                <Input
                  value={item.unit}
                  onChange={(e) => updateItem(index, "unit", e.target.value)}
                  readOnly
                  className="bg-muted"
                />
              </div>

              <div>
                <Label>Unit Price</Label>
                <Input
                  type="number"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updateItem(index, "unitPrice", parseInt(e.target.value))
                  }
                />
              </div>

              <div>
                <Label>Total</Label>
                <Input
                  type="number"
                  value={item.totalPrice}
                  readOnly
                  className="bg-muted"
                />
              </div>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => removeItem(index)}
                disabled={formData.items.length === 1}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Tax (%)</Label>
          <Input
            type="number"
            value={formData.taxPercent}
            min={0}
            max={100}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                taxPercent: parseFloat(e.target.value),
              }))
            }
          />
        </div>
        <div>
          <Label>Discount Type</Label>
          <Select
            value={formData.discountType}
            onValueChange={(val) =>
              setFormData((prev) => ({ ...prev, discountType: val }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percent">Percent (%)</SelectItem>
              <SelectItem value="nominal">Nominal (Rp)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Discount Value</Label>
          <Input
            type="number"
            value={formData.discountValue}
            min={0}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                discountValue: parseFloat(e.target.value),
              }))
            }
          />
        </div>
      </div>

      <div className="bg-muted p-4 rounded">
        <div className="flex justify-between mb-2">
          <span>Subtotal:</span>
          <span>Rp {calculateTotals().subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>Discount:</span>
          <span>- Rp {calculateTotals().discount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>After Discount:</span>
          <span>Rp {calculateTotals().afterDiscount.toLocaleString()}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>Tax ({formData.taxPercent}%):</span>
          <span>Rp {calculateTotals().tax.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>Total:</span>
          <span>Rp {calculateTotals().total.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Sales Order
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

// DN Form Component
const DNForm = ({
  item,
  products,
  salesOrders,
  deliveryNotes,
  sekolahList,
  dapurList,
  yayasanList,
  onSubmit,
  onClose,
  updateSalesOrder,
  warehouses,
}: any) => {
  const [formData, setFormData] = useState({
    soId: item?.soId || "",
    deliveryDate: item?.deliveryDate
      ? new Date(item.deliveryDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    driverId: item?.driverId || "",
    driverName: item?.driverName || "",
    vehicleNumber: item?.vehicleNumber || "",
    notes: item?.notes || "",
    warehouseId: item?.warehouseId || "",
    items: item?.items || [],
  });

  const selectedSO = salesOrders.find((so: any) => so._id === formData.soId);
  const isEditMode = !!item;

  // Get available SOs for DN creation
  const getAvailableSOs = () => {
    return salesOrders.filter((so: any) => {
      // Allow if:
      // - status confirmed
      // - doesn't have DN yet
      return (
        so.status === "confirmed" &&
        !deliveryNotes.some((dn: any) => dn.soId === so._id)
      );
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSO) {
      toast({
        title: "Error",
        description: "Please select a valid Sales Order",
        variant: "destructive",
      });
      return;
    }

    // Validate SO status
    if (selectedSO.status !== "confirmed") {
      toast({
        title: "Error",
        description: "Can only create DN for confirmed Sales Orders",
        variant: "destructive",
      });
      return;
    }

    // Validate batch number for each item
    for (let i = 0; i < selectedSO.items.length; i++) {
      if (
        !formData.items[i] ||
        !formData.items[i].batchNumber ||
        formData.items[i].batchNumber.trim() === ""
      ) {
        toast({
          title: "Error",
          description: `Batch Number wajib diisi untuk item ke-${i + 1}`,
          variant: "destructive",
        });
        return;
      }
    }

    // Set all items to be delivered with full quantity
    const items = selectedSO.items.map((item: any, idx: number) => ({
      productId: item.productId,
      quantity: item.quantity,
      unit: item.unit,
      deliveredQuantity: item.quantity,
      batchNumber: formData.items[idx]?.batchNumber || "",
    }));

    onSubmit({
      ...formData,
      warehouseId: formData.warehouseId,
      items,
      entityId: selectedSO.entityId,
      entityType: selectedSO.entityType,
      deliveryAddress: selectedSO.deliveryAddress,
    });
  };

  const updateSO = (soId: string) => {
    const so = salesOrders.find((s: any) => s._id === soId);
    if (so) {
      // Only allow selecting SOs that are confirmed and don't have DN
      if (so.status !== "confirmed") {
        toast({
          title: "Error",
          description: "Can only create DN for confirmed Sales Orders",
          variant: "destructive",
        });
        return;
      }

      const existingDN = deliveryNotes.find((dn: any) => dn.soId === so._id);
      if (existingDN) {
        toast({
          title: "Error",
          description: "This Sales Order already has a Delivery Note",
          variant: "destructive",
        });
        return;
      }

      setFormData((prev) => ({
        ...prev,
        soId,
      }));
    }
  };

  const getEntityDisplay = (so: any) => {
    const entityName = getCustomerName(
      so.entityId,
      so.entityType,
      sekolahList,
      dapurList,
      yayasanList
    );
    const entityType =
      so.entityType.charAt(0).toUpperCase() + so.entityType.slice(1);
    return `${entityName} (${entityType})`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Sales Order *</Label>
          <Select
            value={formData.soId}
            onValueChange={updateSO}
            disabled={isEditMode}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select SO" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableSOs().map((so: any) => (
                <SelectItem key={so._id} value={so._id}>
                  {so.soNumber} - {getEntityDisplay(so)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Delivery Date *</Label>
          <Input
            type="date"
            value={formData.deliveryDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, deliveryDate: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label>Driver ID *</Label>
          <Input
            value={formData.driverId}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, driverId: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label>Driver Name *</Label>
          <Input
            value={formData.driverName}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, driverName: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label>Vehicle Number *</Label>
          <Input
            value={formData.vehicleNumber}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                vehicleNumber: e.target.value,
              }))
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
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Select warehouse" />
            </SelectTrigger>
            <SelectContent>
              {warehouses.map((wh: any) => (
                <SelectItem key={wh._id} value={wh._id}>
                  {wh.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {selectedSO && (
        <div className="bg-muted p-4 rounded">
          <h4 className="font-semibold mb-2">Sales Order Details</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Entity:</span>
              <p className="font-medium">{getEntityDisplay(selectedSO)}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Delivery Address:</span>
              <p className="font-medium">{selectedSO.deliveryAddress}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Total Items:</span>
              <p className="font-medium">{selectedSO.items.length} item(s)</p>
            </div>
          </div>
        </div>
      )}

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Items</Label>
        </div>

        <div className="space-y-3">
          {selectedSO?.items.map((item: any, index: number) => {
            const product = products.find((p: any) => p._id === item.productId);
            return (
              <div key={index} className="grid grid-cols-4 gap-2 items-end">
                <div>
                  <Label>Product</Label>
                  <Input
                    value={product?.name || ""}
                    readOnly
                    className="bg-muted"
                  />
                </div>

                <div>
                  <Label>Quantity</Label>
                  <Input
                    type="number"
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
                  <Label>Batch Number</Label>
                  <Input
                    value={formData.items[index]?.batchNumber || ""}
                    onChange={(e) =>
                      setFormData((prev) => {
                        const newItems = [...prev.items];
                        if (!newItems[index]) {
                          newItems[index] = {
                            productId: item.productId,
                            quantity: item.quantity,
                            unit: item.unit,
                            deliveredQuantity: item.quantity,
                            batchNumber: "",
                          };
                        }
                        newItems[index].batchNumber = e.target.value;
                        return { ...prev, items: newItems };
                      })
                    }
                  />
                </div>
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

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Delivery Note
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

// Update the SalesOrderCard component
const SalesOrderCard = ({
  order,
  sekolahList,
  dapurList,
  yayasanList,
  onPrint,
  onEdit,
  onDelete,
  onStatusChange,
  getStatusBadgeClass,
}: any) => {
  const entityName = getCustomerName(
    order.entityId,
    order.entityType,
    sekolahList,
    dapurList,
    yayasanList
  );
  const entityTypeDisplay =
    order.entityType.charAt(0).toUpperCase() + order.entityType.slice(1);

  return (
    <Card className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0">
      <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <span className="font-bold text-lg">{order.soNumber}</span>
          </div>
          <Badge className={getStatusBadgeClass(order.status)}>
            {order.status}
          </Badge>
        </div>
        <CardDescription className="text-xs mt-1 text-gray-500">
          {entityName} ({entityTypeDisplay})
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
        <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
          <div>
            <span className="text-gray-500">Order Date</span>
            <div className="font-medium">
              {new Date(order.orderDate).toLocaleDateString()}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Delivery Date</span>
            <div className="font-medium">
              {new Date(order.deliveryDate).toLocaleDateString()}
            </div>
          </div>
          <div>
            <span className="text-gray-500">Total Amount</span>
            <div className="font-medium">Rp {order.total.toLocaleString()}</div>
          </div>
          <div>
            <span className="text-gray-500">Items</span>
            <div className="font-medium">{order.items.length} item(s)</div>
          </div>
        </div>
      </CardContent>
      <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
        <Button variant="outline" size="sm" onClick={() => onPrint(order)}>
          <Printer className="mr-2 h-4 w-4" /> Print
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onStatusChange(order)}
        >
          <Edit className="mr-2 h-4 w-4" /> Change Status
        </Button>
        <Button variant="secondary" size="sm" onClick={() => onEdit(order)}>
          <Edit className="mr-2 h-4 w-4" /> Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(order._id!)}
        >
          <Trash2 className="mr-2 h-4 w-4" /> Delete
        </Button>
      </div>
    </Card>
  );
};

export default SalesModule;
