import React, { useState, useEffect } from "react";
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
  Warehouse,
  Package,
  MapPin,
  Users,
  Download,
  Printer,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Warehouse as WarehouseType, InventoryItem, Product } from "@/lib/db";
import { Koperasi, Dapur } from "@/lib/entities";
import {
  getWarehouses,
  createWarehouse,
  updateWarehouse,
  deleteWarehouse,
} from "@/services/warehouseService";
import { getInventoryItems } from "@/services/inventoryItemService";
import { getProducts } from "@/services/productService";
import { getKoperasis } from "@/services/koperasiService";
import { getDapurs } from "@/services/dapurService";
import { getUsers, User } from "@/services/userService";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const WarehouseModule = () => {
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [filteredWarehouses, setFilteredWarehouses] = useState<WarehouseType[]>(
    []
  );
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [koperasis, setKoperasis] = useState<Koperasi[]>([]);
  const [dapurs, setDapurs] = useState<Dapur[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] =
    useState<WarehouseType | null>(null);
  const [activeTab, setActiveTab] = useState("warehouses");
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Warehouse Management");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (user && warehouses.length > 0) {
      if (user.role === "superadmin") {
        setFilteredWarehouses(warehouses);
      } else {
        const filtered = warehouses.filter((w) => w.entityId === user.entityId);
        setFilteredWarehouses(filtered);
      }
    } else {
      setFilteredWarehouses(warehouses);
    }
  }, [user, warehouses]);

  const loadData = async () => {
    try {
      await withModuleLoading(async () => {
        setError(null);
        const [wh, inv, prod, yay, dap, usr] = await Promise.all([
          getWarehouses(),
          getInventoryItems(),
          getProducts(),
          getKoperasis(),
          getDapurs(),
          getUsers(),
        ]);

        // Validate and set data
        if (Array.isArray(wh)) {
          setWarehouses(wh);
        } else {
          console.error("WarehouseModule: Invalid warehouses data format:", wh);
          setWarehouses([]);
          throw new Error(
            "Invalid warehouses data format received from server"
          );
        }

        if (Array.isArray(inv)) {
          setInventory(inv);
        } else {
          console.error("WarehouseModule: Invalid inventory data format:", inv);
          setInventory([]);
          throw new Error("Invalid inventory data format received from server");
        }

        if (Array.isArray(prod)) {
          setProducts(prod);
        } else {
          console.error("WarehouseModule: Invalid products data format:", prod);
          setProducts([]);
          throw new Error("Invalid products data format received from server");
        }

        if (Array.isArray(yay)) {
          setKoperasis(yay);
        } else {
          console.error("WarehouseModule: Invalid koperasis data format:", yay);
          setKoperasis([]);
        }

        if (Array.isArray(dap)) {
          setDapurs(dap);
        } else {
          console.error("WarehouseModule: Invalid dapurs data format:", dap);
          setDapurs([]);
        }

        if (Array.isArray(usr)) {
          setUsers(usr);
        } else {
          console.error("WarehouseModule: Invalid users data format:", usr);
          setUsers([]);
        }
      }, "Loading warehouse data...");
    } catch (err) {
      console.error("WarehouseModule: Error loading data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load data. Please try again.";
      setError(errorMessage);
      setWarehouses([]);
      setInventory([]);
      setProducts([]);
      setKoperasis([]);
      setDapurs([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWarehouse = () => {
    setEditingWarehouse(null);
    setIsFormOpen(true);
  };

  const handleEditWarehouse = (warehouse: WarehouseType) => {
    setEditingWarehouse(warehouse);
    setIsFormOpen(true);
  };

  const handleDeleteWarehouse = async (id: string) => {
    const warehouseInventory = inventory.filter(
      (inv) => inv.warehouseId === id
    );
    if (warehouseInventory.length > 0) {
      toast({
        title: "Cannot Delete",
        description:
          "Warehouse has inventory items. Please move or remove inventory first.",
        variant: "destructive",
      });
      return;
    }

    // Konfirmasi penghapusan
    if (
      !confirm(
        "Are you sure you want to delete this warehouse? This action cannot be undone."
      )
    ) {
      return;
    }

    try {
      await deleteWarehouse(id);

      // Hapus dari state sebelum loadData untuk memberikan feedback cepat ke user
      setWarehouses((prevWarehouses) =>
        prevWarehouses.filter((warehouse) => warehouse._id !== id)
      );
      setFilteredWarehouses((prevFiltered) =>
        prevFiltered.filter((warehouse) => warehouse._id !== id)
      );

      // Refresh data dari server
      loadData();

      toast({
        title: "Success",
        description: "Warehouse deleted successfully.",
      });
    } catch (error) {
      console.error("Failed to delete warehouse:", error);
      toast({
        title: "Error",
        description: "Failed to delete warehouse. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleSubmitForm = async (
    formData: Omit<
      WarehouseType,
      "_id" | "createdAt" | "updatedAt" | "createdBy" | "isActive"
    >
  ) => {
    // Get entity name for the selected entity (selalu ambil dari frontend)
    const selectedEntity = (formData.type === "koperasi" ? koperasis : dapurs).find(
      (entity) => entity._id === formData.entityId
    );
    const entityName = selectedEntity ? selectedEntity.name : "";

    const submitData = {
      ...formData,
      entityName,
    };

    console.log("WarehouseModule: Submitting form data:", submitData);

    if (editingWarehouse) {
      await updateWarehouse(editingWarehouse._id!, submitData);
      toast({
        title: "Success",
        description: "Warehouse updated successfully.",
      });
    } else {
      // Add required DBEntity fields for creation
      const warehouseData: Omit<WarehouseType, "_id"> = {
        ...submitData,
        createdAt: new Date(),
        updatedAt: new Date(),
        createdBy: user?.id || "",
        isActive: true,
      };
      await createWarehouse(warehouseData);
      toast({
        title: "Success",
        description: "Warehouse created successfully.",
      });
    }
    loadData();
    setIsFormOpen(false);
    setEditingWarehouse(null);
  };

  const getEntityName = (type: string, entityId: string) => {
    if (!entityId) {
      return "No Entity";
    }
    
    if (type === "koperasi") {
      const koperasi = koperasis.find((k) => k._id === entityId);
      return koperasi?.name || "Unknown Koperasi";
    } else if (type === "dapur") {
      const dapur = dapurs.find((d) => d._id === entityId);
      return dapur?.name || "Unknown Dapur";
    } else {
      return "Unknown Entity Type";
    }
  };

  const getManagerName = (managerId: string) => {
    return users.find((u) => u._id === managerId)?.name || "Unknown Manager";
  };

  const getWarehouseInventoryCount = (warehouseId: string) => {
    return inventory.filter((inv) => inv.warehouseId === warehouseId).length;
  };

  const getWarehouseInventoryValue = (warehouseId: string) => {
    return inventory
      .filter((inv) => inv.warehouseId === warehouseId)
      .reduce((total, inv) => total + inv.quantity * inv.cost, 0);
  };

  function handleExportExcel() {
    const ws = XLSX.utils.json_to_sheet(filteredWarehouses);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Warehouses");
    XLSX.writeFile(wb, "warehouses.xlsx");
  }

  function handleExportPDF() {
    const doc = new jsPDF();
    doc.text("Warehouse List", 10, 10);
    filteredWarehouses.forEach((w, i) => {
      doc.text(
        `${i + 1}. ${w.name} (${w.code}) - ${w.type} - ${w.address}`,
        10,
        20 + i * 10
      );
    });
    doc.save("warehouses.pdf");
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
              <Warehouse className="h-5 w-5" />
              Warehouse Management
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
          <Warehouse className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading warehouse data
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
          <h2 className="text-2xl font-bold">Warehouse Management</h2>
          <p className="text-muted-foreground">
            Manage warehouses, locations, and storage capacity
          </p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleCreateWarehouse}>
              <Plus className="mr-2 h-4 w-4" />
              Add Warehouse
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingWarehouse ? "Edit" : "Create"} Warehouse
              </DialogTitle>
            </DialogHeader>
            <WarehouseForm
              user={user}
              warehouse={editingWarehouse}
              koperasis={koperasis}
              dapurs={dapurs}
              users={users}
              onSubmit={handleSubmitForm}
              onClose={() => setIsFormOpen(false)}
              warehouseList={warehouses}
            />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="warehouses">Warehouses</TabsTrigger>
          <TabsTrigger value="inventory-overview">
            Inventory Overview
          </TabsTrigger>
        </TabsList>

        <TabsContent value="warehouses" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-semibold">Warehouses</h3>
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
            </div>
          </div>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-2 md:grid-cols-3">
            {filteredWarehouses.map((warehouse) => (
              <Card
                key={warehouse._id}
                className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
              >
                <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Warehouse className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">
                        {warehouse.name}
                      </span>
                    </div>
                    <Badge variant="outline">{warehouse.code}</Badge>
                  </div>
                  <div className="text-xs mt-1 text-gray-500 flex items-center">
                    <MapPin className="mr-1 h-4 w-4" />
                    {warehouse.address}
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm mb-2">
                    <div className="flex items-center">
                      <Badge variant="secondary" className="mr-2">
                        {warehouse.type}
                      </Badge>
                      <span>
                        {getEntityName(warehouse.type, warehouse.entityId)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Users className="mr-2 h-4 w-4" />
                      <span>{getManagerName(warehouse.managerId)}</span>
                    </div>
                    <div className="flex items-center">
                      <Package className="mr-2 h-4 w-4" />
                      <span>
                        {getWarehouseInventoryCount(warehouse._id!)} items
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Capacity</span>
                      <div className="font-medium">
                        {warehouse.capacity.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-500">Inventory Value</span>
                      <div className="font-medium">
                        Rp{" "}
                        {getWarehouseInventoryValue(
                          warehouse._id!
                        ).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
                <div className="flex flex-wrap gap-2 border-t border-gray-100 px-5 py-3 bg-gray-50 rounded-b-xl mt-auto justify-end">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleEditWarehouse(warehouse)}
                  >
                    <Edit className="mr-2 h-4 w-4" /> Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteWarehouse(warehouse._id!)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {filteredWarehouses.length === 0 && (
            <Card className="text-center py-8">
              <CardContent>
                <Warehouse className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No warehouses found
                </h3>
                <p className="text-muted-foreground mb-4">
                  Get started by creating your first warehouse.
                </p>
                <Button onClick={handleCreateWarehouse}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Warehouse
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="inventory-overview" className="space-y-4">
          <div className="grid gap-6">
            {filteredWarehouses.map((warehouse) => {
              const warehouseInventory = inventory.filter(
                (inv) => inv.warehouseId === warehouse._id
              );
              return (
                <Card
                  key={warehouse._id}
                  className="bg-white shadow border border-gray-100 rounded-xl flex flex-col h-full p-0"
                >
                  <CardHeader className="pb-2 border-b border-gray-100 bg-gray-50 rounded-t-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Warehouse className="h-5 w-5 text-primary" />
                        <span className="font-bold text-lg">
                          {warehouse.name}
                        </span>
                      </div>
                      <Badge variant="outline">
                        {warehouseInventory.length} items
                      </Badge>
                    </div>
                    <div className="text-xs mt-1 text-gray-500">
                      {warehouse.address}
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col gap-2 py-4 px-5">
                    {warehouseInventory.length > 0 ? (
                      <div className="space-y-3">
                        {warehouseInventory.map((item) => {
                          const product = Array.isArray(products)
                            ? products.find((p) => p._id === item.productId)
                            : undefined;
                          return (
                            <div
                              key={item._id}
                              className="flex justify-between items-center p-3 bg-background rounded-lg"
                            >
                              <div>
                                <p className="font-medium">
                                  {product?.name || "Unknown Product"}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Location: {item.location} | Batch:{" "}
                                  {item.batchNumber || "N/A"}
                                </p>
                              </div>
                              <div className="text-right">
                                <Badge
                                  variant={
                                    item.quantity < (product?.minimumStock || 0)
                                      ? "destructive"
                                      : "default"
                                  }
                                >
                                  {item.quantity} {item.unit}
                                </Badge>
                                <p className="text-sm text-muted-foreground">
                                  Reserved: {item.reservedQuantity} {item.unit}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-4">
                        No inventory items in this warehouse
                      </p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const WarehouseForm = ({
  user,
  warehouse,
  koperasis,
  dapurs,
  users,
  onSubmit,
  onClose,
  warehouseList = [],
}: any) => {
  const getInitialFormData = () => {
    const isSuperAdmin = user.role === "superadmin";
    const userRoleAsType =
      user.role === "koperasi" || user.role === "dapur"
        ? user.role
        : "koperasi";

    return {
      code: warehouse?.code || "",
      name: warehouse?.name || "",
      address: warehouse?.address || "",
      type: warehouse?.type || (isSuperAdmin ? "koperasi" : userRoleAsType),
      entityId: warehouse?.entityId || (isSuperAdmin ? "" : user.entityId),
      managerId: warehouse?.managerId || "",
      capacity: warehouse?.capacity || 1000,
    };
  };

  const [formData, setFormData] = useState(getInitialFormData());

  // Update form data when warehouse prop changes (for editing)
  useEffect(() => {
    if (warehouse) {
      console.log("WarehouseForm: Setting form data for edit:", warehouse);
      setFormData({
        code: warehouse.code || "",
        name: warehouse.name || "",
        address: warehouse.address || "",
        type: warehouse.type || "koperasi",
        entityId: warehouse.entityId || "",
        managerId: warehouse.managerId || "",
        capacity: warehouse.capacity || 1000,
      });
    } else {
      console.log("WarehouseForm: Setting initial form data");
      setFormData(getInitialFormData());
    }
  }, [warehouse, user]);

  // Debug form data changes
  useEffect(() => {
    console.log("WarehouseForm: Form data changed:", formData);
    console.log("WarehouseForm: Available entities:", getAvailableEntities());
    console.log("WarehouseForm: Available managers:", getAvailableManagers());
  }, [formData, koperasis, dapurs, users]);

  const getAvailableManagers = () => {
    if (!formData.entityId) {
      const managers = users.filter((u: any) => u.role === "superadmin");
      console.log(
        "WarehouseForm: No entityId, showing superadmin managers:",
        managers
      );
      return managers;
    }
    const managers = users.filter(
      (u: User) => u.entityId === formData.entityId || u.role === "superadmin"
    );
    console.log(
      `WarehouseForm: Showing managers for entityId ${formData.entityId}:`,
      managers
    );
    return managers;
  };

  const getAvailableEntities = () => {
    const entities = formData.type === "koperasi" ? koperasis : dapurs;
    console.log(
      `WarehouseForm: Getting available ${formData.type} entities:`,
      entities
    );
    return entities;
  };

  const generateWarehouseCode = () => {
    const lastCode = (warehouseList || [])
      .map((w: any) => w.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace("WH", ""), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `WH${String(nextNum).padStart(3, "0")}`;
  };

  const handleAutoCode = () => {
    setFormData((prev) => ({ ...prev, code: generateWarehouseCode() }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Get entity name for the selected entity
    const selectedEntity = getAvailableEntities().find(
      (entity) => entity._id === formData.entityId
    );
    const entityName = selectedEntity ? selectedEntity.name : "";

    const submitData = {
      ...formData,
      entityName,
    };

    console.log("WarehouseForm: Submitting form data:", submitData);
    onSubmit(submitData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Code *</Label>
          <div className="flex gap-2">
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAutoCode}
              disabled={!!warehouse}
            >
              Auto
            </Button>
          </div>
        </div>
        <div>
          <Label>Name *</Label>
          <Input
            value={formData.name}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div>
        <Label>Address *</Label>
        <Input
          value={formData.address}
          onChange={(e) =>
            setFormData((prev) => ({ ...prev, address: e.target.value }))
          }
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Type *</Label>
          <Select
            value={formData.type}
            onValueChange={(value: "koperasi" | "dapur") =>
              setFormData((prev) => ({
                ...prev,
                type: value,
                entityId: "",
                managerId: "",
              }))
            }
            disabled={user.role !== "superadmin"}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="koperasi">Koperasi</SelectItem>
              <SelectItem value="dapur">Dapur</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Capacity *</Label>
          <Input
            type="number"
            value={formData.capacity}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                capacity: parseInt(e.target.value),
              }))
            }
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Entity *</Label>
          <Select
            value={formData.entityId}
            onValueChange={(value) => {
              console.log("WarehouseForm: Entity changed to:", value);
              setFormData((prev) => ({
                ...prev,
                entityId: value,
                managerId: "",
              }));
            }}
            disabled={user.role !== "superadmin"}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Select ${formData.type} entity`} />
            </SelectTrigger>
            <SelectContent>
              {getAvailableEntities().map((entity: any) => (
                <SelectItem key={entity._id} value={entity._id}>
                  {entity.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Manager *</Label>
          <Select
            value={formData.managerId}
            onValueChange={(value) => {
              console.log("WarehouseForm: Manager changed to:", value);
              setFormData((prev) => ({ ...prev, managerId: value }));
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select manager" />
            </SelectTrigger>
            <SelectContent>
              {getAvailableManagers().map((user: any) => (
                <SelectItem key={user._id} value={user._id}>
                  {user.name} ({user.role})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex space-x-2">
        <Button type="submit" className="flex-1">
          {warehouse ? "Update" : "Create"} Warehouse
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

export default function WarehouseModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <WarehouseModule />
    </ErrorBoundary>
  );
}
