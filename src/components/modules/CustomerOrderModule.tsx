// src/components/modules/CustomerOrderModule.tsx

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
  Calendar,
  Users,
} from "lucide-react";
import { toast, useToast } from "@/hooks/use-toast";
import {
  getCustomerOrders,
  createCustomerOrder,
  updateCustomerOrder,
  deleteCustomerOrder,
  type CustomerOrder,
  type CustomerOrderItem,
} from "@/services/customerOrderService";
import { getProducts } from "@/services/productService";
import { getSekolahs } from "@/services/sekolahService";
import { useAuth } from "@/contexts/AuthContext";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const CustomerOrderModule = () => {
  const { user } = useAuth();
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [filteredCustomerOrders, setFilteredCustomerOrders] = useState<CustomerOrder[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [sekolahList, setSekolahList] = useState<any[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CustomerOrder | null>(null);
  const [activeTab, setActiveTab] = useState("orders");
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [statusItemEditing, setStatusItemEditing] = useState<CustomerOrder | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CustomerOrder | null>(null);
  const { printDocument } = usePrinterSettings();
  const { withModuleLoading } = useModuleLoading("Customer Management");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (user && customerOrders.length > 0) {
      if (user.role === "superadmin") {
        setFilteredCustomerOrders(customerOrders);
        return;
      }
      const filtered = customerOrders.filter((co) => {
        return co.entityId === user.entityId;
      });
      setFilteredCustomerOrders(filtered);
    } else {
      setFilteredCustomerOrders(customerOrders);
    }
    }, [user, customerOrders]);

  const loadData = async () => {
    try {
      await withModuleLoading(async () => {
        setError(null);
        const [co, prod, sekolah] = await Promise.all([
          getCustomerOrders(),
          getProducts(),
          getSekolahs(),
        ]);

        if (Array.isArray(co)) {
          setCustomerOrders(co);
        } else {
          console.error('CustomerOrderModule: Invalid customer orders data format:', co);
          setCustomerOrders([]);
          throw new Error('Invalid customer orders data format received from server');
        }

        if (Array.isArray(prod)) {
          setProducts(prod);
        } else {
          console.error('CustomerOrderModule: Invalid products data format:', prod);
          setProducts([]);
        }

        if (Array.isArray(sekolah)) {
          setSekolahList(sekolah);
        } else {
          console.error('CustomerOrderModule: Invalid sekolah data format:', sekolah);
          setSekolahList([]);
        }

        }, "Loading customer order data...");
    } catch (err) {
      console.error("CustomerOrderModule: Error loading data:", err);
      const errorMessage = err instanceof Error ? err.message : "Failed to load data. Please try again.";
      setError(errorMessage);
      setCustomerOrders([]);
      setProducts([]);
      setSekolahList([]);
    } finally {
      setLoading(false);
    }
  };

  const generateOrderNumber = async () => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");

    const currentMonthOrders = customerOrders.filter((order) => {
      const orderDate = new Date(order.createdAt);
      return (
        orderDate.getFullYear() === year &&
        orderDate.getMonth() === new Date().getMonth()
      );
    });

    const latestNumber = currentMonthOrders.reduce((max, order) => {
      const numStr = order.orderNumber;
      if (typeof numStr === "string") {
        const numParts = numStr.split("-");
        const num = parseInt(numParts[numParts.length - 1]);
        return num > max ? num : max;
      }
      return max;
    }, 0);

    const nextNumber = String(latestNumber + 1).padStart(3, "0");
    return `CO-${year}${month}-${nextNumber}`;
  };

  const handleCreateItem = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: CustomerOrder) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await withModuleLoading(async () => {
        await deleteCustomerOrder(id);
        await loadData();
      }, "Deleting customer order...");
      
      toast({
        title: "Success",
        description: "Customer order deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting customer order:", error);
      toast({
        title: "Error",
        description: "Failed to delete customer order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (formData: any) => {
    try {
      await withModuleLoading(async () => {
        const dataToSubmit = {
          ...formData,
          createdBy: user?.id,
        };

        if (editingItem) {
          await updateCustomerOrder(editingItem._id!, dataToSubmit);
          toast({
            title: "Success",
            description: "Customer order updated successfully.",
          });
        } else {
          const orderNumber = await generateOrderNumber();
          const newData = {
            ...dataToSubmit,
            orderNumber,
            status: "draft",
          };
          await createCustomerOrder(newData);
          toast({
            title: "Success",
            description: "Customer order created successfully.",
          });
        }
        await loadData();
        setIsFormOpen(false);
        setEditingItem(null);
      }, `${editingItem ? "Updating" : "Creating"} customer order...`);
    } catch (error) {
      console.error("Error saving customer order:", error);
      toast({
        title: "Error",
        description: "Failed to save customer order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePrintItem = async (item: CustomerOrder) => {
    try {
      await printDocument('sales_order', {
        ...item,
        entityName: user?.entityName || 'MBG System',
        customerName: item.sekolahName,
        items: item.items?.map((item: CustomerOrderItem) => {
          const product = products.find((p) => p._id === item.productId);
          return {
            ...item,
            productName: product?.name || 'Unknown Product'
          };
        }) || []
      });
    } catch (error) {
      console.error('Error printing document:', error);
      toast({
        title: "Error",
        description: "Failed to print document. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleOpenStatusDialog = (item: CustomerOrder) => {
    setStatusItemEditing(item);
    setNewStatus(item.status);
    setStatusDialogOpen(true);
  };

  const handleChangeStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusItemEditing) return;

    try {
      await withModuleLoading(async () => {
        await updateCustomerOrder(statusItemEditing._id!, {
          status: newStatus,
        });
        await loadData();
        setStatusDialogOpen(false);
        setStatusItemEditing(null);
        setNewStatus("");
      }, "Updating customer order status...");
      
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

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "confirmed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      case "draft":
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleOpenDetailDialog = (item: CustomerOrder) => {
    setSelectedItem(item);
    setDetailDialogOpen(true);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Customer Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableSkeleton rows={5} columns={8} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading customer order data
          </h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={loadData} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Customer Management</h2>
        <p className="text-muted-foreground">
          Manage customer orders with school meal portions.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Customer Orders</TabsTrigger>
        </TabsList>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Customer Orders
              </CardTitle>
              <CardDescription>
                Daftar pesanan makanan dari sekolah
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-6">
                <div className="flex gap-4">
                  <div className="text-sm">
                    <span className="text-gray-500">Total Orders: </span>
                    <span className="font-semibold">
                      {filteredCustomerOrders.length}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Total Porsi: </span>
                    <span className="font-semibold text-blue-600">
                      {filteredCustomerOrders
                        .reduce((sum, co) => sum + (co.items?.reduce((itemSum, item) => itemSum + (item.jumlahPorsi || 0), 0) || 0), 0)
                        .toLocaleString()} porsi
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-500">Total Nilai: </span>
                    <span className="font-semibold text-orange-600">
                      Rp {filteredCustomerOrders
                        .reduce((sum, co) => sum + (co.items?.reduce((itemSum, item) => itemSum + (item.nilaiPorsi || 0), 0) || 0), 0)
                        .toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Search Nama Sekolah..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-48"
                  />
                  <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                      <Button onClick={handleCreateItem}>
                        <Plus className="mr-2 h-4 w-4" />
                        Create Customer Order
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl overflow-y-auto" style={{ maxHeight: "80vh" }}>
                      <DialogHeader>
                        <DialogTitle>
                          {editingItem ? "Edit" : "Create"} Customer Order
                        </DialogTitle>
                      </DialogHeader>
                      <CustomerOrderForm
                        user={user}
                        item={editingItem}
                        products={products}
                        sekolahList={sekolahList}
                        onSubmit={handleSubmitForm}
                        onClose={() => setIsFormOpen(false)}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="px-3 py-2 border text-left">Nama Sekolah</th>
                      <th className="px-3 py-2 border text-left">Jumlah Porsi</th>
                      <th className="px-3 py-2 border text-left">Nilai Porsi</th>
                      <th className="px-3 py-2 border text-left">Total</th>
                      <th className="px-3 py-2 border text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomerOrders
                      .filter((order) =>
                        order.sekolahName
                          ?.toLowerCase()
                          .includes(search.toLowerCase())
                      )
                      .map((order) => {
                        // Calculate totals from items
                        const totalJumlahPorsi = order.items?.reduce((sum, item) => sum + (item.jumlahPorsi || 0), 0) || 0;
                        const totalNilaiPorsi = order.items?.reduce((sum, item) => sum + (item.nilaiPorsi || 0), 0) || 0;
                        const totalAmount = order.items?.reduce((sum, item) => sum + (item.total || 0), 0) || 0;
                        
                        return (
                          <tr key={order._id} className="hover:bg-gray-50">
                            <td className="px-3 py-2 border">
                              <div className="font-medium">{order.sekolahName}</div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="font-semibold text-blue-600">
                                {totalJumlahPorsi.toLocaleString()} porsi
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="font-semibold text-orange-600">
                                Rp {totalNilaiPorsi.toLocaleString()}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="font-semibold text-green-600">
                                Rp {totalAmount.toLocaleString()}
                              </div>
                            </td>
                            <td className="px-3 py-2 border">
                              <div className="flex gap-1 flex-wrap">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleOpenDetailDialog(order)}
                                >
                                  <Eye className="mr-1 h-3 w-3" /> Detail
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handlePrintItem(order)}
                                >
                                  <Printer className="mr-1 h-3 w-3" /> Print
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditItem(order)}
                                >
                                  <Edit className="mr-1 h-3 w-3" /> Edit
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDeleteItem(order._id!)}
                                >
                                  <Trash2 className="mr-1 h-3 w-3" /> Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Change Order Status</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleChangeStatus} className="space-y-4">
            <Label>Status</Label>
            <Select value={newStatus} onValueChange={setNewStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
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

      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Customer Order: {selectedItem?.orderNumber}
            </DialogTitle>
          </DialogHeader>

          {selectedItem && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Basic Information</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Order Number:</span> {selectedItem.orderNumber}
                    </div>
                    <div>
                      <span className="font-medium">Nama Sekolah:</span> {selectedItem.sekolahName}
                    </div>
                    <div>
                      <span className="font-medium">Order Date:</span>{" "}
                      {new Date(selectedItem.orderDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Delivery Date:</span>{" "}
                      {new Date(selectedItem.deliveryDate).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Delivery Address:</span> {selectedItem.deliveryAddress}
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">Status & Amounts</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Status:</span>
                      <Badge className={`ml-2 ${getStatusBadgeClass(selectedItem.status)}`}>
                        {selectedItem.status}
                      </Badge>
                    </div>
                    <div>
                      <span className="font-medium">Subtotal:</span> Rp{" "}
                      {selectedItem.subtotal?.toLocaleString() || "0"}
                    </div>
                    <div>
                      <span className="font-medium">Tax:</span> Rp{" "}
                      {selectedItem.tax?.toLocaleString() || "0"}
                    </div>
                    <div>
                      <span className="font-medium">Total:</span>{" "}
                      <span className="font-semibold text-green-600">
                        Rp {selectedItem.total?.toLocaleString() || "0"}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Items Count:</span> {selectedItem.items.length} item(s)
                    </div>
                    <div>
                      <span className="font-medium">Created:</span>{" "}
                      {new Date(selectedItem.createdAt).toLocaleDateString()}
                    </div>
                    {selectedItem.notes && (
                      <div>
                        <span className="font-medium">Notes:</span> {selectedItem.notes}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-3">Items</h4>
                <div className="border rounded-lg overflow-hidden">
                  <table className="min-w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-2 text-left border-b">Product</th>
                        <th className="px-3 py-2 text-left border-b">Jumlah Porsi</th>
                        <th className="px-3 py-2 text-left border-b">Nilai Porsi</th>
                        <th className="px-3 py-2 text-left border-b">Total</th>
                        <th className="px-3 py-2 text-left border-b">Unit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedItem.items.map((item: CustomerOrderItem, index: number) => {
                        const product = products.find((p) => p._id === item.productId);
                        return (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-3 py-2 border-b">
                              <div className="font-medium">
                                {product?.name || "Unknown Product"}
                              </div>
                              <div className="text-xs text-gray-500">
                                {product?.sku || "No SKU"}
                              </div>
                            </td>
                            <td className="px-3 py-2 border-b">
                              {item.jumlahPorsi}
                            </td>
                            <td className="px-3 py-2 border-b">
                              Rp {item.nilaiPorsi?.toLocaleString() || "0"}
                            </td>
                            <td className="px-3 py-2 border-b font-medium">
                              Rp {item.total?.toLocaleString() || "0"}
                            </td>
                            <td className="px-3 py-2 border-b">
                              {item.unit}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Customer Order Form Component
const CustomerOrderForm = ({
  user,
  item,
  products,
  sekolahList,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    sekolahId: item?.sekolahId || "",
    orderDate: item?.orderDate
      ? new Date(item.orderDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    deliveryDate: item?.deliveryDate
      ? new Date(item.deliveryDate).toISOString().split("T")[0]
      : "",
    deliveryAddress: item?.deliveryAddress || "",
    items: item?.items || [
      { productId: "", productName: "", jumlahPorsi: 0, nilaiPorsi: 0, total: 0, unit: "" },
    ],
    taxPercent: typeof item?.taxPercent === "number" ? item.taxPercent.toString() : "10",
    notes: item?.notes || "",
  });

  const calculateTotals = () => {
    const subtotal = formData.items.reduce((sum: number, item: any) => sum + item.total, 0);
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
        { productId: "", productName: "", jumlahPorsi: 0, nilaiPorsi: 0, total: 0, unit: "" },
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

      if (field === "productId") {
        const product = products.find((p: any) => p._id === value);
        if (product) {
          newItems[index] = {
            ...newItems[index],
            productName: product.name,
            unit: product.unit,
            nilaiPorsi: product.sellingPrice || 0,
          };
        }
      }

      if (field === "jumlahPorsi" || field === "nilaiPorsi") {
        newItems[index].total = newItems[index].jumlahPorsi * newItems[index].nilaiPorsi;
      }

      return { ...prev, items: newItems };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Sekolah *</Label>
          <Select value={formData.sekolahId} onValueChange={(value) => setFormData((prev) => ({ ...prev, sekolahId: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select sekolah" />
            </SelectTrigger>
            <SelectContent>
              {sekolahList.map((sekolah: any) => (
                <SelectItem key={sekolah._id} value={sekolah._id}>
                  {sekolah.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label>Delivery Address *</Label>
          <Input
            value={formData.deliveryAddress}
            onChange={(e) => setFormData((prev) => ({ ...prev, deliveryAddress: e.target.value }))}
            required
          />
        </div>

        <div>
          <Label>Order Date *</Label>
          <Input
            type="date"
            value={formData.orderDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, orderDate: e.target.value }))}
            required
          />
        </div>

        <div>
          <Label>Delivery Date *</Label>
          <Input
            type="date"
            value={formData.deliveryDate}
            onChange={(e) => setFormData((prev) => ({ ...prev, deliveryDate: e.target.value }))}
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
                  onValueChange={(value) => updateItem(index, "productId", value)}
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
                <Label>Jumlah Porsi</Label>
                <Input
                  type="number"
                  step="1"
                  value={item.jumlahPorsi}
                  onChange={(e) => updateItem(index, "jumlahPorsi", parseInt(e.target.value))}
                />
              </div>

              <div>
                <Label>Nilai Porsi</Label>
                <Input
                  type="number"
                  step="1"
                  value={item.nilaiPorsi}
                  onChange={(e) => updateItem(index, "nilaiPorsi", parseInt(e.target.value))}
                />
              </div>

              <div>
                <Label>Total</Label>
                <Input
                  type="number"
                  step="1"
                  value={item.total}
                  readOnly
                  className="bg-muted"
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Tax (%)</Label>
          <Input
            type="number"
            step="1"
            value={formData.taxPercent}
            min={0}
            max={100}
            onChange={(e) => setFormData((prev) => ({ ...prev, taxPercent: e.target.value }))}
          />
        </div>
        <div>
          <Label>Notes</Label>
          <Input
            value={formData.notes}
            onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
          />
        </div>
      </div>

      <div className="bg-muted p-4 rounded">
        <div className="flex justify-between mb-2">
          <span>Subtotal:</span>
          <span>Rp {calculateTotals().subtotal.toLocaleString()}</span>
        </div>
        <div className="flex justify-between mb-2">
          <span>Tax ({parseFloat(formData.taxPercent) || 0}%):</span>
          <span>Rp {calculateTotals().tax.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-bold">
          <span>Total:</span>
          <span>Rp {calculateTotals().total.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Customer Order
        </Button>
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default function CustomerOrderModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <CustomerOrderModule />
    </ErrorBoundary>
  );
} 