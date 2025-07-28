import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Package, Plus, Search, Edit, Trash2 } from "lucide-react";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/services/productService";
import { getSuppliers } from "@/services/supplierService";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { Product, Supplier } from "@/lib/db";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { ProgressLoading } from "@/components/ui/loading";
import { LoadingSpinner } from "@/components/ui/loading";
import { useAuth } from "@/contexts/AuthContext";

// ============================================================================
// PRODUCT MODULE COMPONENT
// ============================================================================

const ProductModuleContent = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [progress, setProgress] = useState(0);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    unit: "",
    unitPrice: "",
    sellingPrice: "",
    minimumStock: "",
    supplierIds: [] as string[],
    isActive: true,
  });

  // New category and unit input state
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState("");
  const [showNewUnitInput, setShowNewUnitInput] = useState(false);
  const [newUnitInput, setNewUnitInput] = useState("");

  // ============================================================================
  // HOOKS
  // ============================================================================

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Products");
  const { user } = useAuth();

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  const loadData = async () => {
    try {
      setProgress(10);
      await withModuleLoading(async () => {
        setLoading(true);
        setProgress(30);
        setError(null);
        const [productsData, suppliersData] = await Promise.all([
          getProducts(),
          getSuppliers(),
        ]);

        // Validate and set products data
        if (Array.isArray(productsData)) {
          // Debug logging untuk semua produk
          console.log(
            "ProductModule: All products loaded:",
            productsData.length
          );
          if (productsData.length > 0) {
            console.log("ProductModule: Sample product structure:", {
              _id: productsData[0]._id,
              name: productsData[0].name,
              entityId: productsData[0].entityId,
              supplierIds: productsData[0].supplierIds,
              hasEntityId: "entityId" in productsData[0],
              hasSupplierIds: "supplierIds" in productsData[0],
            });
          }

          // Filter products for supplier - hanya produk yang dimiliki oleh supplier ini
          let filteredProducts = productsData;
          if (user?.entityType === "supplier") {
            console.log("ProductModule: Filtering for supplier user:", {
              entityType: user?.entityType,
              entityId: user?.entityId,
            });

            // Filter produk berdasarkan entityId supplier
            filteredProducts = productsData.filter((product: any) => {
              // Cek entityId langsung
              if (product.entityId === user?.entityId) {
                console.log(
                  "ProductModule: Found product by entityId:",
                  product.name
                );
                return true;
              }

              // Cek supplierIds array
              if (
                Array.isArray(product.supplierIds) &&
                product.supplierIds.includes(user?.entityId)
              ) {
                console.log(
                  "ProductModule: Found product by supplierIds:",
                  product.name
                );
                return true;
              }

              // Cek supplierId (singular)
              if (product.supplierId === user?.entityId) {
                console.log(
                  "ProductModule: Found product by supplierId:",
                  product.name
                );
                return true;
              }

              return false;
            });
          }

          setProducts(filteredProducts);
        } else {
          console.error(
            "ProductModule: Invalid products data format:",
            productsData
          );
          setProducts([]);
          throw new Error("Invalid products data format received from server");
        }

        // Validate and set suppliers data
        if (Array.isArray(suppliersData)) {
          // Debug logging untuk supplier data
          console.log(
            "ProductModule: Suppliers loaded:",
            suppliersData?.length || 0
          );
          console.log(
            "ProductModule: Sample suppliers:",
            suppliersData?.slice(0, 3)
          );

          // Log detail struktur supplier pertama

          setSuppliers(suppliersData);
        } else {
          console.error(
            "ProductModule: Invalid suppliers data format:",
            suppliersData
          );
          setSuppliers([]);
          // Don't throw error for suppliers, just log warning
        }
        setProgress(70);
      }, "Loading products...");
      setProgress(100);
    } catch (err) {
      setProgress(0);
      console.error("ProductModule: Error loading data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load data. Please try again.";
      setError(errorMessage);
      setProducts([]);
      setSuppliers([]);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  // ============================================================================
  // FORM HANDLERS
  // ============================================================================

  const handleCreateProduct = () => {
    resetForm();
    setIsFormOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    try {
      // Validate product data before setting form
      if (!product || !product._id) {
        console.error(
          "ProductModule: Invalid product data for editing:",
          product
        );
        toast({
          title: "Error",
          description: "Invalid product data. Please try again.",
          variant: "destructive",
        });
        return;
      }

      setEditingProduct(product);
      setFormData({
        name: product.name || "",
        description: product.description || "",
        category: product.category || "",
        unit: product.unit || "",
        unitPrice:
          typeof product.unitPrice === "number"
            ? product.unitPrice.toString()
            : "",
        sellingPrice:
          typeof product.sellingPrice === "number"
            ? product.sellingPrice.toString()
            : "",
        minimumStock:
          typeof product.minimumStock === "number"
            ? product.minimumStock.toString()
            : "",
        supplierIds:
          user?.entityType === "supplier" && user?.entityId
            ? [user.entityId]
            : Array.isArray(product.supplierIds)
              ? product.supplierIds
              : [],
        isActive: Boolean(product.isActive),
      });

      // Reset new category and unit input state when editing
      setShowNewCategoryInput(false);
      setNewCategoryInput("");
      setShowNewUnitInput(false);
      setNewUnitInput("");

      setIsFormOpen(true);
    } catch (error) {
      console.error("ProductModule: Error setting edit form:", error);
      toast({
        title: "Error",
        description: "Failed to load product data for editing.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await withModuleLoading(async () => {
        await deleteProduct(id);
      }, "Deleting product...");

      // Remove the product from state completely
      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== id)
      );

      toast({
        title: "Success",
        description: "Product deleted successfully.",
      });
    } catch (error) {
      console.error("🔍 ProductModule: Error deleting product:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete product";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      category: "",
      unit: "",
      unitPrice: "",
      sellingPrice: "",
      minimumStock: "",
      supplierIds:
        user?.entityType === "supplier" && user?.entityId
          ? [user.entityId]
          : [],
      isActive: true,
    });
    setEditingProduct(null);
    setShowNewCategoryInput(false);
    setNewCategoryInput("");
    setShowNewUnitInput(false);
    setNewUnitInput("");
  };

  // Helper function to get supplier names from supplierIds
  const getSupplierNames = (supplierIds: string[]) => {
    if (!supplierIds || supplierIds.length === 0) return [];

    // Debug logging untuk supplier lookup
    console.log(
      "ProductModule - getSupplierNames: Input supplierIds:",
      supplierIds
    );
    console.log(
      "ProductModule - getSupplierNames: Available suppliers:",
      suppliers?.length || 0
    );
    console.log(
      "ProductModule - getSupplierNames: Sample suppliers:",
      suppliers?.slice(0, 3)
    );

    return supplierIds.map((id) => {
      console.log(
        "ProductModule - getSupplierNames: Looking for supplier ID:",
        id
      );
      const supplier = suppliers.find((s) => s._id === id);
      console.log(
        "ProductModule - getSupplierNames: Found supplier:",
        supplier
      );

      if (supplier) {
        // Coba berbagai kemungkinan field name
        const supplierName =
          supplier.name ||
          supplier.entityName ||
          supplier.code ||
          `Supplier ${id.substring(0, 8)}...`;
        console.log(
          "ProductModule - getSupplierNames: Supplier name resolved:",
          supplierName
        );
        return supplierName;
      } else {
        console.log(
          "ProductModule - getSupplierNames: Supplier not found, using fallback"
        );
        return `Supplier ${id.substring(0, 8)}...`;
      }
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Validate form data before submission
      if (!formData.name.trim()) {
        toast({
          title: "Error",
          description: "Product name is required.",
          variant: "destructive",
        });
        return;
      }

      if (!formData.category.trim()) {
        toast({
          title: "Error",
          description: "Product category is required.",
          variant: "destructive",
        });
        return;
      }

      if (!formData.unit.trim()) {
        toast({
          title: "Error",
          description: "Product unit is required.",
          variant: "destructive",
        });
        return;
      }

      const unitPrice = parseFloat(formData.unitPrice);
      const sellingPrice = parseFloat(formData.sellingPrice);
      const minimumStock = parseInt(formData.minimumStock);

      if (isNaN(unitPrice) || unitPrice < 0) {
        toast({
          title: "Error",
          description: "Please enter a valid unit price.",
          variant: "destructive",
        });
        return;
      }

      if (isNaN(sellingPrice) || sellingPrice < 0) {
        toast({
          title: "Error",
          description: "Please enter a valid selling price.",
          variant: "destructive",
        });
        return;
      }

      if (isNaN(minimumStock) || minimumStock < 0) {
        toast({
          title: "Error",
          description: "Please enter a valid minimum stock.",
          variant: "destructive",
        });
        return;
      }

      await withModuleLoading(
        async () => {
          // Auto-set supplier ID for supplier users
          let finalFormData = { ...formData };
          if (user?.entityType === "supplier" && user?.entityId) {
            finalFormData.supplierIds = [user.entityId];
            console.log(
              "ProductModule: Auto-setting supplier ID for supplier user:",
              user.entityId
            );
          }

          const productData = {
            ...finalFormData,
            unitPrice,
            sellingPrice,
            minimumStock,
          };

          if (editingProduct) {
            await updateProduct(editingProduct._id!, productData);
            toast({
              title: "Success",
              description: "Product updated successfully.",
            });
          } else {
            await createProduct(productData);
            toast({
              title: "Success",
              description: "Product created successfully.",
            });
          }

          await loadData();
          setIsFormOpen(false);
          resetForm();
        },
        editingProduct ? "Updating product..." : "Creating product..."
      );
    } catch (error) {
      console.error("ProductModule: Error saving product:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save product";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // FILTERING & SEARCH
  // ============================================================================

  const filteredProducts = products.filter((product) => {
    // Validate product data before filtering
    if (!product || typeof product !== "object") {
      return false;
    }

    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      !categoryFilter ||
      categoryFilter === "all" ||
      product.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // Predefined categories
  const predefinedCategories = [
    "Bahan Baku",
    "Produk Jadi",
    "Aset Logistik",
    "Peralatan",
    "Kemasan",
    "Bumbu",
    "Sayuran",
    "Buah",
    "Daging",
    "Ikan",
    "Susu & Telur",
    "Makanan Ringan",
    "Minuman",
    "Lainnya",
  ];

  // Get unique categories from existing products and combine with predefined
  const existingCategories = [
    ...new Set(products.map((p) => p.category).filter(Boolean)),
  ];
  const categories = [
    ...new Set([...predefinedCategories, ...existingCategories]),
  ];

  // Predefined units
  const predefinedUnits = [
    "pcs",
    "kg",
    "g",
    "l",
    "ml",
    "box",
    "pack",
    "sachet",
    "botol",
    "kaleng",
    "bungkus",
    "lembar",
    "meter",
    "cm",
    "buah",
    "ikat",
    "kilo",
    "gram",
    "liter",
    "mililiter",
    "set",
    "pasang",
    "roll",
    "kardus",
    "dus",
  ];

  // Get unique units from existing products and combine with predefined
  const existingUnits = [
    ...new Set(products.map((p) => p.unit).filter(Boolean)),
  ];
  const units = [...new Set([...predefinedUnits, ...existingUnits])];

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    loadData();
  }, []);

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
              Products
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProgressLoading
              progress={progress}
              message="Loading products..."
            />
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
          <h3 className="text-lg font-semibold mb-2">Error loading products</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={loadData} variant="outline" disabled={loading}>
            {loading ? <LoadingSpinner size="sm" /> : "Try Again"}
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
              <Package className="h-5 w-5" />
              {user?.entityType === "supplier" ? "My Products" : "Products"}
            </CardTitle>
            <Button
              onClick={handleCreateProduct}
              className="flex items-center gap-2"
              disabled={loading}
            >
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={
                    user?.entityType === "supplier"
                      ? "Search my products..."
                      : "Search products..."
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={categoryFilter}
                onValueChange={setCategoryFilter}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="min-w-full border text-sm">
              <thead>
                <tr className="bg-gray-50">
                  <th className="px-3 py-2 border text-left">Product Name</th>
                  <th className="px-3 py-2 border text-left">Category</th>
                  <th className="px-3 py-2 border text-left">Unit</th>
                  <th className="px-3 py-2 border text-left">Buy Price</th>
                  <th className="px-3 py-2 border text-left">Sell Price</th>
                  <th className="px-3 py-2 border text-left">Min Stock</th>
                  {user?.entityType !== "supplier" && (
                    <th className="px-3 py-2 border text-left">Suppliers</th>
                  )}
                  {/* <th className="px-3 py-2 border text-left">Koperasi</th> */}
                  <th className="px-3 py-2 border text-left">Status</th>
                  <th className="px-3 py-2 border text-left">Created</th>
                  <th className="px-3 py-2 border text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  // Validate product data before rendering
                  if (!product || !product._id || !product.name) {
                    return null;
                  }

                  return (
                    <tr key={product._id} className="hover:bg-gray-50">
                      <td className="px-3 py-2 border">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-blue-400" />
                          <div className="font-medium">{product.name}</div>
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-sm">
                          {product.category || "No Category"}
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-sm">{product.unit || "N/A"}</div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="font-semibold text-green-600">
                          Rp{" "}
                          {typeof product.unitPrice === "number"
                            ? product.unitPrice.toLocaleString()
                            : "0"}
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="font-semibold text-blue-600">
                          Rp{" "}
                          {typeof product.sellingPrice === "number"
                            ? product.sellingPrice.toLocaleString()
                            : "0"}
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-sm">
                          {typeof product.minimumStock === "number"
                            ? product.minimumStock
                            : "0"}
                        </div>
                      </td>
                      {user?.entityType !== "supplier" && (
                        <td className="px-3 py-2 border">
                          <div className="text-sm">
                            {(() => {
                              // Debug logging untuk product supplier data
                              console.log(
                                "ProductModule - Table rendering: Product:",
                                product.name
                              );
                              console.log(
                                "ProductModule - Table rendering: Product supplierIds:",
                                product.supplierIds
                              );

                              const supplierNames = getSupplierNames(
                                product.supplierIds || []
                              );
                              console.log(
                                "ProductModule - Table rendering: Resolved supplier names:",
                                supplierNames
                              );

                              if (supplierNames.length === 0) {
                                return (
                                  <span className="text-xs text-gray-400">
                                    No suppliers
                                  </span>
                                );
                              }
                              return (
                                <div className="flex flex-wrap gap-1">
                                  {supplierNames.map((name, index) => (
                                    <Badge
                                      key={index}
                                      variant="outline"
                                      className="text-xs"
                                    >
                                      {name}
                                    </Badge>
                                  ))}
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                      )}
                      {/* <td className="px-3 py-2 border">
                        <div className="text-sm">
                          {product.koperasiName ? (
                            <Badge variant="outline" className="text-xs">
                              {product.koperasiName}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </div>
                      </td> */}
                      <td className="px-3 py-2 border">
                        <Badge
                          variant={product.isActive ? "default" : "secondary"}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="text-xs text-gray-500">
                          {product.createdAt
                            ? new Date(product.createdAt).toLocaleDateString()
                            : "N/A"}
                        </div>
                      </td>
                      <td className="px-3 py-2 border">
                        <div className="flex gap-1 flex-wrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditProduct(product)}
                            disabled={loading}
                          >
                            <Edit className="mr-1 h-3 w-3" /> Edit
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteProduct(product._id!)}
                            disabled={loading}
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

          {filteredProducts.length === 0 && (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {user?.entityType === "supplier"
                  ? "No products found"
                  : "No products found"}
              </h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || (categoryFilter && categoryFilter !== "all")
                  ? "Try adjusting your search or filter criteria."
                  : user?.entityType === "supplier"
                    ? "No products found for your supplier account. This might be because: 1) No products have been created yet, 2) Products are not properly associated with your supplier account (entityId: " +
                      (user?.entityId || "unknown") +
                      "), or 3) Database connection issues. Please check the console for debugging information."
                    : "Get started by creating your first product."}
              </p>
              {!searchTerm && (!categoryFilter || categoryFilter === "all") && (
                <Button onClick={handleCreateProduct} disabled={loading}>
                  Create Product
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Edit Product" : "Create New Product"}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? "Update the product information below."
                : user?.entityType === "supplier"
                  ? "Fill in the product information below. This product will be available for purchase orders from customers."
                  : "Fill in the product information below."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  disabled={loading}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="category">Category *</Label>
                {showNewCategoryInput ? (
                  <div className="space-y-2">
                    <Input
                      value={newCategoryInput}
                      onChange={(e) => setNewCategoryInput(e.target.value)}
                      placeholder="Enter new category name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (newCategoryInput.trim()) {
                            setFormData({
                              ...formData,
                              category: newCategoryInput.trim(),
                            });
                            setNewCategoryInput("");
                            setShowNewCategoryInput(false);
                          }
                        }
                      }}
                      disabled={loading}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          if (newCategoryInput.trim()) {
                            setFormData({
                              ...formData,
                              category: newCategoryInput.trim(),
                            });
                            setNewCategoryInput("");
                            setShowNewCategoryInput(false);
                          }
                        }}
                        disabled={loading}
                      >
                        Add Category
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowNewCategoryInput(false);
                          setNewCategoryInput("");
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Select
                    value={formData.category}
                    onValueChange={(value) => {
                      if (value === "new") {
                        setShowNewCategoryInput(true);
                      } else {
                        setFormData({ ...formData, category: value });
                      }
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                      <SelectItem
                        value="new"
                        className="text-primary font-medium"
                      >
                        + Add New Category
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {formData.category &&
                  !categories.includes(formData.category) && (
                    <p className="text-xs text-muted-foreground mt-1">
                      New category: {formData.category}
                    </p>
                  )}
              </div>

              <div>
                <Label htmlFor="unit">Unit *</Label>
                {showNewUnitInput ? (
                  <div className="space-y-2">
                    <Input
                      value={newUnitInput}
                      onChange={(e) => setNewUnitInput(e.target.value)}
                      placeholder="Enter new unit name"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          if (newUnitInput.trim()) {
                            setFormData({
                              ...formData,
                              unit: newUnitInput.trim(),
                            });
                            setNewUnitInput("");
                            setShowNewUnitInput(false);
                          }
                        }
                      }}
                      disabled={loading}
                    />
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          if (newUnitInput.trim()) {
                            setFormData({
                              ...formData,
                              unit: newUnitInput.trim(),
                            });
                            setNewUnitInput("");
                            setShowNewUnitInput(false);
                          }
                        }}
                        disabled={loading}
                      >
                        Add Unit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowNewUnitInput(false);
                          setNewUnitInput("");
                        }}
                        disabled={loading}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => {
                      if (value === "new") {
                        setShowNewUnitInput(true);
                      } else {
                        setFormData({ ...formData, unit: value });
                      }
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map((unit) => (
                        <SelectItem key={unit} value={unit}>
                          {unit}
                        </SelectItem>
                      ))}
                      <SelectItem
                        value="new"
                        className="text-primary font-medium"
                      >
                        + Add New Unit
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {formData.unit && !units.includes(formData.unit) && (
                  <p className="text-xs text-muted-foreground mt-1">
                    New unit: {formData.unit}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="unitPrice">Buy Price *</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  step="0.01"
                  value={formData.unitPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, unitPrice: e.target.value })
                  }
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="sellingPrice">Sell Price *</Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, sellingPrice: e.target.value })
                  }
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <Label htmlFor="minimumStock">Min Stock *</Label>
                <Input
                  id="minimumStock"
                  type="number"
                  value={formData.minimumStock}
                  onChange={(e) =>
                    setFormData({ ...formData, minimumStock: e.target.value })
                  }
                  required
                  disabled={loading}
                />
              </div>

              {user?.entityType !== "supplier" && (
                <div className="md:col-span-2">
                  <Label htmlFor="suppliers">Suppliers</Label>
                  <Select
                    value=""
                    onValueChange={(value) => {
                      if (value && !formData.supplierIds.includes(value)) {
                        setFormData({
                          ...formData,
                          supplierIds: [...formData.supplierIds, value],
                        });
                      }
                    }}
                    disabled={loading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select suppliers" />
                    </SelectTrigger>
                    <SelectContent>
                      {suppliers.map((supplier) => (
                        <SelectItem
                          key={supplier._id}
                          value={supplier._id!}
                          disabled={formData.supplierIds.includes(
                            supplier._id!
                          )}
                        >
                          {supplier.name ||
                            supplier.entityName ||
                            supplier.code ||
                            `Supplier ${supplier._id?.substring(0, 8)}...`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Display selected suppliers */}
                  {formData.supplierIds.length > 0 && (
                    <div className="mt-2 space-y-2">
                      <Label className="text-sm font-medium">
                        Selected Suppliers:
                      </Label>
                      <div className="flex flex-wrap gap-2">
                        {formData.supplierIds.map((supplierId) => {
                          const supplier = suppliers.find(
                            (s) => s._id === supplierId
                          );
                          const supplierName = supplier
                            ? supplier.name ||
                              supplier.entityName ||
                              supplier.code ||
                              `Supplier ${supplierId.substring(0, 8)}...`
                            : `Supplier ${supplierId.substring(0, 8)}...`;

                          return (
                            <Badge
                              key={supplierId}
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              {supplierName}
                              <button
                                type="button"
                                onClick={() => {
                                  setFormData({
                                    ...formData,
                                    supplierIds: formData.supplierIds.filter(
                                      (id) => id !== supplierId
                                    ),
                                  });
                                }}
                                className="ml-1 text-xs hover:text-destructive"
                                disabled={loading}
                              >
                                ×
                              </button>
                            </Badge>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {suppliers.length === 0 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      No suppliers available. Please add suppliers first.
                    </p>
                  )}
                </div>
              )}

              {user?.entityType === "supplier" && (
                <div className="md:col-span-2">
                  <Label className="text-sm font-medium text-muted-foreground">
                    This product will be associated with your supplier account
                    automatically.
                  </Label>
                </div>
              )}

              <div className="md:col-span-2 flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isActive: checked })
                  }
                  disabled={loading}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {editingProduct ? "Update Product" : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const ProductModule = () => {
  return (
    <ErrorBoundary>
      <ProductModuleContent />
    </ErrorBoundary>
  );
};

export default ProductModule;
