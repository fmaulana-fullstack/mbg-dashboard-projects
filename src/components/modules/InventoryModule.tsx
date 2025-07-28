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
  Package,
  Warehouse,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Download,
  Printer,
  Filter,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  InventoryItem,
  Warehouse as WarehouseType,
  Product,
  StockMovement,
} from "@/lib/db";
import {
  getInventoryItems,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
} from "@/services/inventoryItemService";
import { getWarehouses } from "@/services/warehouseService";
import { getProducts } from "@/services/productService";
import {
  getStockMovements,
  createStockMovement,
} from "@/services/stockMovementService";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const InventoryModule = () => {
  const { user } = useAuth();
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);

  const [visibleWarehouses, setVisibleWarehouses] = useState<WarehouseType[]>(
    []
  );
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("all");

  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>(
    []
  );
  const [filteredMovements, setFilteredMovements] = useState<StockMovement[]>(
    []
  );

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isStockAdjustmentOpen, setIsStockAdjustmentOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [activeTab, setActiveTab] = useState("inventory");
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Inventory Management");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // Filter warehouses based on user's entity
  useEffect(() => {
    if (user && warehouses.length > 0) {
      if (user.role === "superadmin") {
        setVisibleWarehouses(warehouses);
      } else {
        const filtered = warehouses.filter((w) => w.entityId === user.entityId);
        setVisibleWarehouses(filtered);
      }
    } else {
      setVisibleWarehouses([]);
    }
  }, [user, warehouses]);

  // Filter data based on selected warehouse
  useEffect(() => {
    const visibleWarehouseIds = new Set(visibleWarehouses.map((w) => w._id));

    // Filter Inventory Items
    let items = inventoryItems.filter((item) =>
      visibleWarehouseIds.has(item.warehouseId)
    );
    if (selectedWarehouseId !== "all") {
      items = items.filter((item) => item.warehouseId === selectedWarehouseId);
    }
    setFilteredInventory(items);

    // Filter Stock Movements
    let movements = stockMovements.filter((mov) =>
      visibleWarehouseIds.has(mov.warehouseId)
    );
    if (selectedWarehouseId !== "all") {
      movements = movements.filter(
        (mov) => mov.warehouseId === selectedWarehouseId
      );
    }
    setFilteredMovements(movements);
  }, [selectedWarehouseId, inventoryItems, stockMovements, visibleWarehouses]);

  const loadData = async () => {
    try {
      await withModuleLoading(async () => {
        setError(null);
        const [inv, wh, prod, mov] = await Promise.all([
          getInventoryItems(),
          getWarehouses(),
          getProducts(),
          getStockMovements(),
        ]);

        // Validate and set data
        if (Array.isArray(inv)) {
          setInventoryItems(inv);
        } else {
          console.error('InventoryModule: Invalid inventory items data format:', inv);
          setInventoryItems([]);
          throw new Error('Invalid inventory items data format received from server');
        }

        if (Array.isArray(wh)) {
          setWarehouses(wh);
        } else {
          console.error('InventoryModule: Invalid warehouses data format:', wh);
          setWarehouses([]);
          throw new Error('Invalid warehouses data format received from server');
        }

        if (Array.isArray(prod)) {
          setProducts(prod);
        } else {
          console.error('InventoryModule: Invalid products data format:', prod);
          setProducts([]);
          throw new Error('Invalid products data format received from server');
        }

        if (Array.isArray(mov)) {
          setStockMovements(mov);
        } else {
          console.error('InventoryModule: Invalid stock movements data format:', mov);
          setStockMovements([]);
          throw new Error('Invalid stock movements data format received from server');
        }

        }, "Loading inventory data...");
    } catch (err) {
      console.error("InventoryModule: Error loading data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load data. Please try again.";
      setError(errorMessage);
      setInventoryItems([]);
      setWarehouses([]);
      setProducts([]);
      setStockMovements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItem = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: InventoryItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    const item = inventoryItems.find((inv) => inv._id === id);
    if (item && item.quantity > 0) {
      toast({
        title: "Cannot Delete",
        description:
          "Cannot delete inventory item with stock. Please adjust stock to zero first.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await deleteInventoryItem(id);
      
      // Immediately update state by removing the deleted item
      setInventoryItems(prevItems => prevItems.filter(item => item._id !== id));
      
      toast({
        title: "Success",
        description: "Inventory item deleted successfully.",
      });
      
      // Also reload from server to ensure consistency
      setTimeout(() => {
        loadData();
      }, 100);
      
    } catch (error) {
      console.error('🔍 InventoryModule: Error deleting item:', error);
      toast({
        title: "Error",
        description: "Failed to delete inventory item. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (
    formData: Omit<InventoryItem, keyof import("@/lib/db").DBEntity>
  ) => {
    if (editingItem) {
      await updateInventoryItem(editingItem._id!, formData);
      toast({
        title: "Success",
        description: "Inventory item updated successfully.",
      });
    } else {
      await createInventoryItem(formData);
      toast({
        title: "Success",
        description: "Inventory item created successfully.",
      });
    }
    loadData();
    setIsFormOpen(false);
    setEditingItem(null);
  };

  const handleStockAdjustment = async (adjustmentData: any) => {
    const { inventoryId, adjustmentType, quantity, reason } = adjustmentData;
    const item = inventoryItems.find((inv) => inv._id === inventoryId);
    if (!item) return;
    let newQuantity = item.quantity;
    let movementType: "in" | "out" = "in";
    if (adjustmentType === "increase") {
      newQuantity += quantity;
      movementType = "in";
    } else {
      newQuantity = Math.max(0, newQuantity - quantity);
      movementType = "out";
    }
    await updateInventoryItem(inventoryId, { quantity: newQuantity });
    await createStockMovement({
      productId: item.productId,
      warehouseId: item.warehouseId,
      movementType: movementType,
      quantity: quantity,
      unit: item.unit,
      referenceType: "ADJUSTMENT",
      referenceId: inventoryId,
      notes: reason,
    });
    loadData();
    setIsStockAdjustmentOpen(false);
    toast({
      title: "Success",
      description: "Stock adjustment completed successfully.",
    });
  };

  const getLowStockItems = () => {
    return filteredInventory.filter((item) => {
      const product = Array.isArray(products)
        ? products.find((p) => p._id === item.productId)
        : undefined;
      return product && item.quantity < product.minimumStock;
    });
  };

  function handleExportExcel() {
    const ws = XLSX.utils.json_to_sheet(filteredInventory);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory");
    XLSX.writeFile(wb, "inventory.xlsx");
  }

  function handleExportPDF() {
    const doc = new jsPDF();
    doc.text("Inventory List", 10, 10);
    (doc as any).autoTable({
      head: [["Product", "Warehouse", "Quantity", "Unit", "Location"]],
      body: filteredInventory.map((item) => {
        const product = Array.isArray(products)
          ? products.find((p) => p._id === item.productId)
          : undefined;
        const warehouse = warehouses.find((w) => w._id === item.warehouseId);
        return [
          product?.name || "Unknown",
          warehouse?.name || "Unknown",
          item.quantity,
          item.unit,
          item.location,
        ];
      }),
    });
    doc.save("inventory.pdf");
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Inventory Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableSkeleton rows={5} columns={6} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading inventory data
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
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Inventory Management</h2>
          <p className="text-muted-foreground">
            Manage inventory, warehouses, and stock movements
          </p>
        </div>
        {visibleWarehouses.length > 2 && (
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select
              value={selectedWarehouseId}
              onValueChange={setSelectedWarehouseId}
            >
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Filter by warehouse..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Warehouses</SelectItem>
                {visibleWarehouses.map((w) => (
                                          <SelectItem key={w._id} value={w._id || ''}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      {getLowStockItems().length > 0 && (
        <Card className="border-orange-200 bg-orange-50 shadow rounded-xl">
          <CardHeader className="pb-2 border-b border-orange-200 bg-orange-100 rounded-t-xl">
            <CardTitle className="flex items-center text-orange-700 gap-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-bold text-lg">Low Stock Alert</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-orange-600 mb-3">
              {getLowStockItems().length} items are below minimum stock level in
              the selected warehouses.
            </p>
            <div className="space-y-2">
              {getLowStockItems()
                .slice(0, 3)
                .map((item) => {
                  const product = products.find(
                    (p) => p._id === item.productId
                  );
                  return (
                    <div
                      key={item._id}
                      className="flex justify-between items-center"
                    >
                      <span>{product?.name}</span>
                      <Badge variant="destructive">
                        {item.quantity}/{product?.minimumStock} {item.unit}
                      </Badge>
                    </div>
                  );
                })}
              {getLowStockItems().length > 3 && (
                <p className="text-sm text-orange-600">
                  ...and {getLowStockItems().length - 3} more items
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="movements">Stock Movements</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Inventory Items</h3>
            <div className="space-x-2 flex">
              <Button
                variant="outline"
                onClick={() => window.print()}
                title="Print"
              >
                <Printer className="mr-2 h-4 w-4" /> Print
              </Button>
              <Button
                variant="outline"
                onClick={handleExportPDF}
                title="Export PDF"
              >
                <Download className="mr-2 h-4 w-4" /> PDF
              </Button>
              <Button
                variant="outline"
                onClick={handleExportExcel}
                title="Export Excel"
              >
                <Download className="mr-2 h-4 w-4" /> Excel
              </Button>
              <Dialog
                open={isStockAdjustmentOpen}
                onOpenChange={setIsStockAdjustmentOpen}
              >
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Stock Adjustment
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Stock Adjustment</DialogTitle>
                  </DialogHeader>
                  <StockAdjustmentForm
                    inventoryItems={filteredInventory}
                    products={products}
                    warehouses={visibleWarehouses}
                    onSubmit={handleStockAdjustment}
                    onClose={() => setIsStockAdjustmentOpen(false)}
                  />
                </DialogContent>
              </Dialog>
              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button onClick={handleCreateItem}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Inventory Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingItem ? "Edit" : "Create"} Inventory Item
                    </DialogTitle>
                  </DialogHeader>
                  <InventoryForm
                    user={user}
                    item={editingItem}
                    products={products}
                    warehouses={visibleWarehouses}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {filteredInventory.map((item) => {
              const product = Array.isArray(products)
                ? products.find((p) => p._id === item.productId)
                : undefined;
              const warehouse = warehouses.find(
                (w) => w._id === item.warehouseId
              );
              const isLowStock =
                product && item.quantity < product.minimumStock;

              return (
                <Card
                  key={item._id}
                  className={`bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0 ${
                    isLowStock ? "border-orange-200" : ""
                  }`}
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">
                          {product?.name || "Unknown Product"}
                        </span>
                      </div>
                      <Badge variant={isLowStock ? "destructive" : "default"}>
                        {item.quantity} {item.unit}
                      </Badge>
                    </div>
                    <CardDescription className="text-xs mt-1 text-gray-500">
                      Warehouse: {warehouse?.name || "Unknown"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                      <div>
                        <span className="text-gray-500">Reserved</span>
                        <div className="font-medium">
                          {item.reservedQuantity} {item.unit}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Available</span>
                        <div className="font-medium">
                          {item.quantity - item.reservedQuantity} {item.unit}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Location</span>
                        <div className="font-medium">{item.location}</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Cost/Unit</span>
                        <div className="font-medium">
                          Rp {item.cost.toLocaleString()}
                        </div>
                      </div>
                      {item.batchNumber && (
                        <div className="col-span-2">
                          <span className="text-gray-500">Batch</span>
                          <div className="font-medium">{item.batchNumber}</div>
                        </div>
                      )}
                      {item.expiryDate && (
                        <div className="col-span-2">
                          <span className="text-gray-500">Expires</span>
                          <div className="font-medium">
                            {new Date(item.expiryDate).toLocaleDateString()}
                          </div>
                        </div>
                      )}
                      {isLowStock && (
                        <div className="col-span-2">
                          <Badge
                            variant="destructive"
                            className="w-full justify-center"
                          >
                            Low Stock Alert
                          </Badge>
                        </div>
                      )}
                    </div>
                  </CardContent>
                  <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleEditItem(item)}
                    >
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDeleteItem(item._id!)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>

          {filteredInventory.length === 0 && (
            <Card className="text-center py-8">
              <CardContent>
                <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No inventory items found
                </h3>
                <p className="text-muted-foreground mb-4">
                  Get started by adding your first inventory item or adjust the
                  warehouse filter.
                </p>
                <Button onClick={handleCreateItem}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Item
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="movements" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Stock Movements</h3>
          </div>

          <div className="space-y-4">
            {filteredMovements.map((movement) => {
              const product = Array.isArray(products)
                ? products.find((p) => p._id === movement.productId)
                : undefined;
              const warehouse = warehouses.find(
                (w) => w._id === movement.warehouseId
              );

              return (
                <Card key={movement._id} className="bg-muted/50">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {movement.movementType === "in" ? (
                          <TrendingUp className="h-5 w-5 text-green-500" />
                        ) : (
                          <TrendingDown className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">
                            {product?.name || "Unknown Product"}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {movement.movementType.toUpperCase()} -{" "}
                            {movement.quantity} {movement.unit}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Warehouse: {warehouse?.name || "Unknown"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{movement.referenceType}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(movement.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    {movement.notes && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        {movement.notes}
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}

            {filteredMovements.length === 0 && (
              <Card className="text-center py-8">
                <CardContent>
                  <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    No stock movements found
                  </h3>
                  <p className="text-muted-foreground">
                    Stock movements for the selected warehouse will appear here.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const InventoryForm = ({
  user,
  item,
  products,
  warehouses,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    productId: item?.productId || "",
    warehouseId: item?.warehouseId || "",
    quantity: item?.quantity || 0,
    reservedQuantity: item?.reservedQuantity || 0,
    unit: item?.unit || "",
    batchNumber: item?.batchNumber || "",
    expiryDate: item?.expiryDate
      ? new Date(item.expiryDate).toISOString().split("T")[0]
      : "",
    cost: item?.cost || 0,
    location: item?.location || "",
  });

  const availableProducts = React.useMemo(() => {
    if (!user || !products) return [];
    if (user.role === "superadmin") {
      return products;
    }
    // Perbaiki: filter berdasarkan entityId, bukan createdBy
    return products.filter((p: Product) => p.entityId === user.entityId);
  }, [user, products]);

  const handleProductChange = (productId: string) => {
    const product = products.find((p: any) => p._id === productId);
    setFormData((prev) => ({
      ...prev,
      productId,
      unit: product?.unit || "",
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      expiryDate: formData.expiryDate
        ? new Date(formData.expiryDate)
        : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Product *</Label>
          <Select
            value={formData.productId}
            onValueChange={handleProductChange}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select product" />
            </SelectTrigger>
            <SelectContent>
              {availableProducts.map((product: Product) => (
                                        <SelectItem key={product._id} value={product._id || ''}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
              {warehouses.map((warehouse: WarehouseType) => (
                                        <SelectItem key={warehouse._id} value={warehouse._id || ''}>
                  {warehouse.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Quantity *</Label>
          <Input
            type="number"
            value={formData.quantity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                quantity: parseFloat(e.target.value),
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Reserved Quantity</Label>
          <Input
            type="number"
            value={formData.reservedQuantity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                reservedQuantity: parseFloat(e.target.value),
              }))
            }
          />
        </div>
        <div>
          <Label>Unit *</Label>
          <Input
            value={formData.unit}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, unit: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Batch Number</Label>
          <Input
            value={formData.batchNumber}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, batchNumber: e.target.value }))
            }
          />
        </div>
        <div>
          <Label>Expiry Date</Label>
          <Input
            type="date"
            value={formData.expiryDate}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, expiryDate: e.target.value }))
            }
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Cost per Unit *</Label>
          <Input
            type="number"
            value={formData.cost}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                cost: parseFloat(e.target.value),
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Location *</Label>
          <Input
            value={formData.location}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, location: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {item ? "Update" : "Create"} Inventory Item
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

const StockAdjustmentForm = ({
  inventoryItems,
  products,
  warehouses,
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    inventoryId: "",
    adjustmentType: "increase" as "increase" | "decrease",
    quantity: 0,
    reason: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const selectedItem = inventoryItems.find(
    (item: InventoryItem) => item._id === formData.inventoryId
  );
  const selectedProduct = products.find(
    (p: Product) => p._id === selectedItem?.productId
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label>Inventory Item *</Label>
        <Select
          value={formData.inventoryId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, inventoryId: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select inventory item" />
          </SelectTrigger>
          <SelectContent>
            {inventoryItems.map((item: InventoryItem) => {
              const product = products.find(
                (p: Product) => p._id === item.productId
              );
              const warehouse = warehouses.find(
                (w: WarehouseType) => w._id === item.warehouseId
              );
              return (
                                        <SelectItem key={item._id} value={item._id || ''}>
                  {product?.name} - {warehouse?.name} ({item.quantity}{" "}
                  {item.unit})
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      {selectedItem && (
        <div className="p-3 bg-muted rounded-lg">
          <p>
            <strong>Current Stock:</strong> {selectedItem.quantity}{" "}
            {selectedItem.unit}
          </p>
          <p>
            <strong>Product:</strong> {selectedProduct?.name}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Adjustment Type *</Label>
          <Select
            value={formData.adjustmentType}
            onValueChange={(value: "increase" | "decrease") =>
              setFormData((prev) => ({ ...prev, adjustmentType: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="increase">Increase Stock</SelectItem>
              <SelectItem value="decrease">Decrease Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Quantity *</Label>
          <Input
            type="number"
            min="0"
            value={formData.quantity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                quantity: parseFloat(e.target.value),
              }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Reason *</Label>
        <Input
          value={formData.reason}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, reason: e.target.value }))
          }
          placeholder="e.g., Physical count adjustment, Damaged goods, etc."
          required
        />
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          Apply Adjustment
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

// ============================================================================
// EXPORT WITH ERROR BOUNDARY
// ============================================================================

export default function InventoryModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <InventoryModule />
    </ErrorBoundary>
  );
}
