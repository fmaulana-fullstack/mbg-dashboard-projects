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
import { useToast } from "@/hooks/use-toast";
import { SalesOrder, DeliveryNote, Product, Sekolah } from "@/lib/db";
import DatabaseService from "@/services/databaseService";
import QRCode from "react-qr-code";

const SalesModule = () => {
  const [salesOrders, setSalesOrders] = useState<SalesOrder[]>([]);
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNote[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [sekolahList, setSekolahList] = useState<Sekolah[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("so");
  const { toast } = useToast();
  const db = DatabaseService.getInstance();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setSalesOrders(db.getAll("salesOrders"));
    setDeliveryNotes(db.getAll("deliveryNotes"));
    setProducts(db.getAll("products"));
    setSekolahList(db.getAll("sekolah"));
  };

  const generateNumber = (type: string) => {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, "0");
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `${type}-${year}${month}-${random}`;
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

  const handleDeleteItem = (id: string) => {
    const tables = {
      so: "salesOrders" as const,
      dn: "deliveryNotes" as const,
    };

    db.delete(tables[activeTab as keyof typeof tables], id);
    loadData();
    toast({
      title: "Success",
      description: "Item deleted successfully.",
    });
  };

  const handleSubmitForm = (formData: any) => {
    const tables = {
      so: "salesOrders" as const,
      dn: "deliveryNotes" as const,
    };

    if (editingItem) {
      db.update(
        tables[activeTab as keyof typeof tables],
        editingItem._id,
        formData
      );
      toast({
        title: "Success",
        description: "Item updated successfully.",
      });
    } else {
      const numberField = activeTab === "so" ? "soNumber" : "dnNumber";
      const numberPrefix = activeTab === "so" ? "SO" : "DN";

      const newData = {
        ...formData,
        [numberField]: generateNumber(numberPrefix),
        status: activeTab === "so" ? "draft" : "preparing",
        qrCode: activeTab === "dn" ? generateQRCode() : undefined,
      };

      db.create(
        tables[activeTab as keyof typeof tables],
        newData,
        "current-user"
      );
      toast({
        title: "Success",
        description: "Item created successfully.",
      });
    }

    loadData();
    setIsFormOpen(false);
    setEditingItem(null);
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

  const generateSOPrintContent = (so: SalesOrder) => {
    const sekolah = sekolahList.find((s) => s._id === so.sekolahId);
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
            <p><strong>Sekolah:</strong> ${sekolah?.name || "Unknown"}</p>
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
                .map((item) => {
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

  const generateDNPrintContent = (dn: DeliveryNote) => {
    const sekolah = sekolahList.find((s) => s._id === dn.sekolahId);
    const so = salesOrders.find((s) => s._id === dn.soId);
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
            <p><strong>Sekolah:</strong> ${sekolah?.name || "Unknown"}</p>
            <p><strong>Delivery Date:</strong> ${new Date(
              dn.deliveryDate
            ).toLocaleDateString()}</p>
            <p><strong>Status:</strong> ${dn.status}</p>
            <p><strong>Driver:</strong> ${dn.driverId}</p>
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
                <th>Quantity</th>
                <th>Delivered Qty</th>
                <th>Unit</th>
                <th>Condition</th>
              </tr>
            </thead>
            <tbody>
              ${dn.items
                .map((item) => {
                  const product = products.find(
                    (p) => p._id === item.productId
                  );
                  return `
                  <tr>
                    <td>${product?.name || "Unknown Product"}</td>
                    <td>${item.quantity}</td>
                    <td>${item.deliveredQuantity}</td>
                    <td>${item.unit}</td>
                    <td>${item.condition}</td>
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
              <p>${dn.deliveredBy || "Driver"}</p>
            </div>
            <div>
              <p>Received By:</p>
              <br><br>
              <p>_________________</p>
              <p>${dn.receivedBy || "School Representative"}</p>
            </div>
          </div>

          <div style="margin-top: 30px; text-align: center;">
            <p><strong>Scan QR Code: ${dn.qrCode}</strong></p>
          </div>
        </body>
      </html>
    `;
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
                className="max-w-4xl"
                style={{ maxHeight: "90vh", overflowY: "auto" }}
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
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {salesOrders.map((order) => (
              <Card
                key={order._id}
                className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
              >
                <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">
                        {order.soNumber}
                      </span>
                    </div>
                    <Badge variant="outline">{order.status}</Badge>
                  </div>
                  <CardDescription className="text-xs mt-1 text-gray-500">
                    Customer:{" "}
                    {sekolahList.find((s) => s._id === order.sekolahId)?.name}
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
                      <div className="font-medium">
                        Rp {order.total.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Items</span>
                      <div className="font-medium">
                        {order.items.length} item(s)
                      </div>
                    </div>
                  </div>
                </CardContent>
                <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePrintItem(order)}
                  >
                    <Printer className="mr-2 h-4 w-4" /> Print
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleEditItem(order)}
                  >
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteItem(order._id!)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="dn" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Delivery Notes</h3>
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
                className="max-w-4xl"
                style={{ maxHeight: "90vh", overflowY: "auto" }}
              >
                <DialogHeader>
                  <DialogTitle>
                    {editingItem ? "Edit" : "Create"} Delivery Note
                  </DialogTitle>
                </DialogHeader>
                <DNForm
                  item={editingItem}
                  products={products}
                  sekolahList={sekolahList}
                  salesOrders={salesOrders}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 gap-3">
            {deliveryNotes.map((note) => (
              <Card
                key={note._id}
                className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
              >
                <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">{note.dnNumber}</span>
                    </div>
                    <Badge variant="outline">{note.status}</Badge>
                  </div>
                  <CardDescription className="text-xs mt-1 text-gray-500">
                    Sales Order:{" "}
                    {salesOrders.find((s) => s._id === note.soId)?.soNumber}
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
                      <span className="text-gray-500">Items</span>
                      <div className="font-medium">
                        {note.items.length} item(s)
                      </div>
                    </div>
                    {note.qrCode && (
                      <div className="col-span-2 flex items-center gap-2 mt-2">
                        <QrCode className="h-5 w-5 text-primary" />
                        <span className="text-sm font-mono">{note.qrCode}</span>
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
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// SO Form Component
const SOForm = ({ item, products, sekolahList, onSubmit, onClose }: any) => {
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
      { productId: "", quantity: 0, unit: "", unitPrice: 0, totalPrice: 0 },
    ],
  });

  const calculateTotals = () => {
    const subtotal = formData.items.reduce(
      (sum: number, item: any) => sum + item.totalPrice,
      0
    );
    return { subtotal, total: subtotal };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { subtotal, total } = calculateTotals();
    onSubmit({
      ...formData,
      subtotal,
      total,
    });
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
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };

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
          <Label>Sekolah *</Label>
          <Select
            value={formData.sekolahId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, sekolahId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Sekolah" />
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

      <div className="bg-muted p-4 rounded">
        <div className="flex justify-between">
          <span>
            <strong>Total:</strong>
          </span>
          <span>
            <strong>Rp {calculateTotals().total.toLocaleString()}</strong>
          </span>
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
  sekolahList,
  salesOrders,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    soId: item?.soId || "",
    sekolahId: item?.sekolahId || "",
    deliveryDate: item?.deliveryDate
      ? new Date(item.deliveryDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    driverId: item?.driverId || "",
    notes: item?.notes || "",
    items: item?.items || [
      {
        productId: "",
        quantity: 0,
        unit: "",
        deliveredQuantity: 0,
        condition: "good",
      },
    ],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Sales Order *</Label>
          <Select
            value={formData.soId}
            onValueChange={(value) =>
              setFormData((prev) => ({ ...prev, soId: value }))
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Select SO" />
            </SelectTrigger>
            <SelectContent>
              {salesOrders.map((so: any) => (
                <SelectItem key={so._id} value={so._id}>
                  {so.soNumber}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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

export default SalesModule;
