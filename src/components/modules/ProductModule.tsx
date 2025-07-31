import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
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
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import {
  Package,
  Plus,
  Search,
  Edit,
  Trash2,
  Filter,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  Tag,
  DollarSign,
} from 'lucide-react';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '@/services/productService';

import { useModuleLoading } from '@/hooks/useNavigationLoading';
import { TableSkeleton } from '@/components/ui/loading';
import { Product, Supplier } from '@/lib/db';
import { ErrorBoundary } from '@/components/ui/error-boundary';

import { useAuth } from '@/contexts/AuthContext';

// ============================================================================
// PRODUCT MODULE COMPONENT
// ============================================================================

const ProductModuleContent = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [progress, setProgress] = useState(0);
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'date'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    unit: '',
    unitPrice: '',
    sellingPrice: '',
    minimumStock: '',
    supplierIds: [] as string[],
  });

  // New category and unit input state
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [showNewUnitInput, setShowNewUnitInput] = useState(false);
  const [newUnitInput, setNewUnitInput] = useState('');

  // ============================================================================
  // HOOKS
  // ============================================================================

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading('Products');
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
        const [productsData] = await Promise.all([getProducts()]);

        // Validate and set products data
        if (Array.isArray(productsData)) {
          // Debug logging untuk semua produk
          console.log(
            'ProductModule: All products loaded:',
            productsData.length
          );
          if (productsData.length > 0) {
            console.log('ProductModule: Sample product structure:', {
              _id: productsData[0]._id,
              name: productsData[0].name,
              entityId: productsData[0].entityId,
              supplierIds: productsData[0].supplierIds,
              hasEntityId: 'entityId' in productsData[0],
              hasSupplierIds: 'supplierIds' in productsData[0],
            });
          }

          // Filter products for supplier - hanya produk yang dimiliki oleh supplier ini
          let filteredProducts = productsData;
          if (user?.entityType === 'supplier') {
            console.log('ProductModule: Filtering for supplier user:', {
              entityType: user?.entityType,
              entityId: user?.entityId,
            });

            // Filter produk berdasarkan entityId supplier
            filteredProducts = productsData.filter((product: any) => {
              // Cek entityId langsung
              if (product.entityId === user?.entityId) {
                console.log(
                  'ProductModule: Found product by entityId:',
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
                  'ProductModule: Found product by supplierIds:',
                  product.name
                );
                return true;
              }

              // Cek supplierId (singular)
              if (product.supplierId === user?.entityId) {
                console.log(
                  'ProductModule: Found product by supplierId:',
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
            'ProductModule: Invalid products data format:',
            productsData
          );
          setProducts([]);
          throw new Error('Invalid products data format received from server');
        }

        setProgress(70);
      }, 'Loading products...');
      setProgress(100);
    } catch (err) {
      setProgress(0);
      console.error('ProductModule: Error loading data:', err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Failed to load data. Please try again.';
      setError(errorMessage);
      setProducts([]);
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
          'ProductModule: Invalid product data for editing:',
          product
        );
        toast({
          title: 'Error',
          description: 'Invalid product data. Please try again.',
          variant: 'destructive',
        });
        return;
      }

      setEditingProduct(product);
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category: product.category || '',
        unit: product.unit || '',
        unitPrice:
          typeof product.unitPrice === 'number'
            ? product.unitPrice.toString()
            : '',
        sellingPrice:
          typeof product.sellingPrice === 'number'
            ? product.sellingPrice.toString()
            : '',
        minimumStock:
          typeof product.minimumStock === 'number'
            ? product.minimumStock.toString()
            : '',
        supplierIds: [],
      });

      // Reset new category and unit input state when editing
      setShowNewCategoryInput(false);
      setNewCategoryInput('');
      setShowNewUnitInput(false);
      setNewUnitInput('');

      setIsFormOpen(true);
    } catch (error) {
      console.error('ProductModule: Error setting edit form:', error);
      toast({
        title: 'Error',
        description: 'Failed to load product data for editing.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await withModuleLoading(async () => {
        await deleteProduct(id);
      }, 'Deleting product...');

      // Remove the product from state completely
      setProducts((prevProducts) =>
        prevProducts.filter((product) => product._id !== id)
      );

      toast({
        title: 'Success',
        description: 'Product deleted successfully.',
      });
    } catch (error) {
      console.error('🔍 ProductModule: Error deleting product:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to delete product';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: '',
      unit: '',
      unitPrice: '',
      sellingPrice: '',
      minimumStock: '',
      supplierIds: [],
    });
    setEditingProduct(null);
    setShowNewCategoryInput(false);
    setNewCategoryInput('');
    setShowNewUnitInput(false);
    setNewUnitInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Validate form data before submission
      if (!formData.name.trim()) {
        toast({
          title: 'Error',
          description: 'Product name is required.',
          variant: 'destructive',
        });
        return;
      }

      if (!formData.category.trim()) {
        toast({
          title: 'Error',
          description: 'Product category is required.',
          variant: 'destructive',
        });
        return;
      }

      if (!formData.unit.trim()) {
        toast({
          title: 'Error',
          description: 'Product unit is required.',
          variant: 'destructive',
        });
        return;
      }

      const unitPrice = parseFloat(formData.unitPrice);
      const sellingPrice = parseFloat(formData.sellingPrice);
      const minimumStock = parseInt(formData.minimumStock);

      if (isNaN(unitPrice) || unitPrice < 0) {
        toast({
          title: 'Error',
          description: 'Please enter a valid unit price.',
          variant: 'destructive',
        });
        return;
      }

      if (isNaN(sellingPrice) || sellingPrice < 0) {
        toast({
          title: 'Error',
          description: 'Please enter a valid selling price.',
          variant: 'destructive',
        });
        return;
      }

      if (isNaN(minimumStock) || minimumStock < 0) {
        toast({
          title: 'Error',
          description: 'Please enter a valid minimum stock.',
          variant: 'destructive',
        });
        return;
      }

      await withModuleLoading(
        async () => {
          const productData = {
            ...formData,
            unitPrice,
            sellingPrice,
            minimumStock,
          };

          if (editingProduct) {
            await updateProduct(editingProduct._id!, productData);
            toast({
              title: 'Success',
              description: 'Product updated successfully.',
            });
          } else {
            await createProduct(productData);
            toast({
              title: 'Success',
              description: 'Product created successfully.',
            });
          }

          await loadData();
          setIsFormOpen(false);
          resetForm();
        },
        editingProduct ? 'Updating product...' : 'Creating product...'
      );
    } catch (error) {
      console.error('ProductModule: Error saving product:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to save product';
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  // ============================================================================
  // FILTERING & SEARCH
  // ============================================================================

  const filteredProducts = products
    .filter((product) => {
      // Validate product data before filtering
      if (!product || typeof product !== 'object') {
        return false;
      }

      const matchesSearch =
        product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        !categoryFilter ||
        categoryFilter === 'all' ||
        product.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'name':
          comparison = (a.name || '').localeCompare(b.name || '');
          break;
        case 'price':
          comparison = (a.sellingPrice || 0) - (b.sellingPrice || 0);
          break;
        case 'date':
          comparison =
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime();
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'desc' ? -comparison : comparison;
    });

  // Statistics for dashboard cards
  const stats = {
    totalProducts: products.length,
    totalValue: products.reduce(
      (sum, product) => sum + (product.sellingPrice || 0),
      0
    ),
    lowStock: products.filter((product) => (product.minimumStock || 0) < 10)
      .length,
    categories: new Set(products.map((p) => p.category).filter(Boolean)).size,
  };

  const getCategoryColor = (category: string) => {
    const colors = [
      'bg-blue-50 border-blue-200 text-blue-800',
      'bg-green-50 border-green-200 text-green-800',
      'bg-purple-50 border-purple-200 text-purple-800',
      'bg-orange-50 border-orange-200 text-orange-800',
      'bg-pink-50 border-pink-200 text-pink-800',
      'bg-indigo-50 border-indigo-200 text-indigo-800',
    ];
    const index = category.length % colors.length;
    return colors[index];
  };

  // Predefined categories
  const predefinedCategories = [
    'Bahan Baku',
    'Produk Jadi',
    'Aset Logistik',
    'Peralatan',
    'Kemasan',
    'Bumbu',
    'Sayuran',
    'Buah',
    'Daging',
    'Ikan',
    'Susu & Telur',
    'Makanan Ringan',
    'Minuman',
    'Lainnya',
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
    'pcs',
    'kg',
    'g',
    'l',
    'ml',
    'box',
    'pack',
    'sachet',
    'botol',
    'kaleng',
    'bungkus',
    'lembar',
    'meter',
    'cm',
    'buah',
    'ikat',
    'kilo',
    'gram',
    'liter',
    'mililiter',
    'set',
    'pasang',
    'roll',
    'kardus',
    'dus',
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

  if (error) {
    return (
      <Card className='text-center py-8'>
        <CardContent>
          <Package className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>Error loading products</h3>
          <p className='text-muted-foreground mb-4'>{error}</p>
          <Button onClick={loadData} variant='outline' disabled={loading}>
            {loading ? 'Loading...' : 'Try Again'}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Header with Stats */}
      <div className='space-y-4'>
        <div className='flex items-center justify-between'>
          <div>
            <h1 className='text-3xl font-bold tracking-tight'>
              {user?.entityType === 'supplier'
                ? 'My Products'
                : 'Product Management'}
            </h1>
            <p className='text-muted-foreground'>
              {user?.entityType === 'supplier'
                ? 'Manage your product catalog and inventory'
                : 'Manage your product catalog and inventory'}
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              onClick={loadData}
              variant='outline'
              size='sm'
              disabled={loading}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
            <Button onClick={handleCreateProduct} disabled={loading}>
              <Plus className='mr-2 h-4 w-4' />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          <Card className='bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-blue-600'>
                    Total Products
                  </p>
                  <p className='text-2xl font-bold text-blue-900'>
                    {stats.totalProducts}
                  </p>
                </div>
                <div className='p-3 bg-blue-200 rounded-full'>
                  <Package className='h-6 w-6 text-blue-700' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='bg-gradient-to-br from-green-50 to-green-100 border-green-200'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-green-600'>
                    Total Value
                  </p>
                  <p className='text-2xl font-bold text-green-900'>
                    Rp {stats.totalValue.toLocaleString()}
                  </p>
                </div>
                <div className='p-3 bg-green-200 rounded-full'>
                  <DollarSign className='h-6 w-6 text-green-700' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-orange-600'>
                    Low Stock Alert
                  </p>
                  <p className='text-2xl font-bold text-orange-900'>
                    {stats.lowStock}
                  </p>
                </div>
                <div className='p-3 bg-orange-200 rounded-full'>
                  <AlertTriangle className='h-6 w-6 text-orange-700' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-purple-600'>
                    Categories
                  </p>
                  <p className='text-2xl font-bold text-purple-900'>
                    {stats.categories}
                  </p>
                </div>
                <div className='p-3 bg-purple-200 rounded-full'>
                  <Tag className='h-6 w-6 text-purple-700' />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Filters and Controls */}
      <Card>
        <CardContent className='p-6'>
          <div className='flex flex-col lg:flex-row gap-4'>
            <div className='flex-1'>
              <div className='relative'>
                <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4' />
                <Input
                  placeholder={
                    user?.entityType === 'supplier'
                      ? 'Search my products...'
                      : 'Search products...'
                  }
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='pl-10'
                />
              </div>
            </div>

            <div className='flex flex-col sm:flex-row gap-2'>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className='w-full sm:w-48'>
                  <SelectValue placeholder='All Categories' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={sortBy}
                onValueChange={(value: 'name' | 'price' | 'date') =>
                  setSortBy(value)
                }
              >
                <SelectTrigger className='w-full sm:w-32'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='name'>Name</SelectItem>
                  <SelectItem value='price'>Price</SelectItem>
                  <SelectItem value='date'>Date</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant='outline'
                size='icon'
                onClick={() =>
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                }
              >
                <TrendingUp
                  className={`h-4 w-4 ${sortOrder === 'desc' ? 'rotate-180' : ''}`}
                />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content */}
      {loading ? (
        <Card>
          <CardContent className='p-0'>
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead className='bg-muted/50'>
                  <tr>
                    <th className='text-left p-4 font-medium'>Product</th>
                    <th className='text-left p-4 font-medium'>Category</th>
                    <th className='text-left p-4 font-medium'>Unit</th>
                    <th className='text-left p-4 font-medium'>Buy Price</th>
                    {!(
                      user?.role === 'ahligizi' && user?.entityType === 'dapur'
                    ) && (
                      <th className='text-left p-4 font-medium'>Sell Price</th>
                    )}
                    <th className='text-left p-4 font-medium'>Min Stock</th>
                    <th className='text-left p-4 font-medium'>Status</th>
                    <th className='text-left p-4 font-medium'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className='border-b'>
                      <td className='p-4'>
                        <div className='flex items-center gap-3'>
                          <div className='h-10 w-10 bg-gray-200 rounded-lg animate-pulse' />
                          <div>
                            <div className='h-4 w-24 bg-gray-200 rounded animate-pulse mb-2' />
                            <div className='h-3 w-16 bg-gray-200 rounded animate-pulse' />
                          </div>
                        </div>
                      </td>
                      <td className='p-4'>
                        <div className='h-4 w-20 bg-gray-200 rounded animate-pulse' />
                      </td>
                      <td className='p-4'>
                        <div className='h-4 w-12 bg-gray-200 rounded animate-pulse' />
                      </td>
                      <td className='p-4'>
                        <div className='h-4 w-16 bg-gray-200 rounded animate-pulse' />
                      </td>
                      {!(
                        user?.role === 'ahligizi' &&
                        user?.entityType === 'dapur'
                      ) && (
                        <td className='p-4'>
                          <div className='h-4 w-16 bg-gray-200 rounded animate-pulse' />
                        </td>
                      )}
                      <td className='p-4'>
                        <div className='h-4 w-8 bg-gray-200 rounded animate-pulse' />
                      </td>
                      <td className='p-4'>
                        <div className='h-4 w-16 bg-gray-200 rounded animate-pulse' />
                      </td>
                      <td className='p-4'>
                        <div className='flex gap-2'>
                          <div className='h-8 w-16 bg-gray-200 rounded animate-pulse' />
                          <div className='h-8 w-16 bg-gray-200 rounded animate-pulse' />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : filteredProducts.length === 0 ? (
        <Card className='text-center py-12'>
          <CardContent>
            <Package className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
            <h3 className='text-lg font-semibold mb-2'>
              {searchTerm || (categoryFilter && categoryFilter !== 'all')
                ? 'No products found'
                : user?.entityType === 'supplier'
                  ? 'No products in your catalog'
                  : 'No products found'}
            </h3>
            <p className='text-muted-foreground mb-4'>
              {searchTerm || (categoryFilter && categoryFilter !== 'all')
                ? 'Try adjusting your search or filter criteria.'
                : user?.entityType === 'supplier'
                  ? 'Start building your product catalog to showcase your offerings.'
                  : 'Get started by creating your first product.'}
            </p>
            {!searchTerm && (!categoryFilter || categoryFilter === 'all') && (
              <Button onClick={handleCreateProduct} disabled={loading}>
                <Plus className='mr-2 h-4 w-4' />
                Create Product
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className='p-0'>
            <div className='overflow-x-auto'>
              <table className='w-full'>
                <thead className='bg-muted/50'>
                  <tr>
                    <th className='text-left p-4 font-medium'>Product</th>
                    <th className='text-left p-4 font-medium'>Category</th>
                    <th className='text-left p-4 font-medium'>Unit</th>
                    <th className='text-left p-4 font-medium'>Buy Price</th>
                    {!(
                      user?.role === 'ahligizi' && user?.entityType === 'dapur'
                    ) && (
                      <th className='text-left p-4 font-medium'>Sell Price</th>
                    )}
                    <th className='text-left p-4 font-medium'>Min Stock</th>
                    <th className='text-left p-4 font-medium'>Status</th>
                    <th className='text-left p-4 font-medium'>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className='border-b hover:bg-muted/30 transition-colors'
                    >
                      <td className='p-4'>
                        <div className='flex items-center gap-3'>
                          <div className='p-2 rounded-lg bg-primary/10 text-primary'>
                            <Package className='h-4 w-4' />
                          </div>
                          <div>
                            <div className='font-medium'>{product.name}</div>
                            {product.description && (
                              <div className='text-sm text-muted-foreground truncate max-w-xs'>
                                {product.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className='p-4'>
                        <Badge
                          variant='outline'
                          className={getCategoryColor(product.category || '')}
                        >
                          {product.category || 'No Category'}
                        </Badge>
                      </td>
                      <td className='p-4'>
                        <div className='text-sm'>{product.unit || 'N/A'}</div>
                      </td>
                      <td className='p-4'>
                        <div className='font-semibold text-green-600'>
                          Rp {(product.unitPrice || 0).toLocaleString()}
                        </div>
                      </td>
                      {!(
                        user?.role === 'ahligizi' &&
                        user?.entityType === 'dapur'
                      ) && (
                        <td className='p-4'>
                          <div className='font-semibold text-blue-600'>
                            Rp {(product.sellingPrice || 0).toLocaleString()}
                          </div>
                        </td>
                      )}
                      <td className='p-4'>
                        <div className='flex items-center gap-2'>
                          <span className='text-sm'>
                            {product.minimumStock || 0}
                          </span>
                          {(product.minimumStock || 0) < 10 && (
                            <AlertTriangle className='h-4 w-4 text-orange-500' />
                          )}
                        </div>
                      </td>
                      <td className='p-4'>
                        {(product.minimumStock || 0) < 10 ? (
                          <Badge variant='destructive'>Low Stock</Badge>
                        ) : (
                          <Badge
                            variant='outline'
                            className='text-green-600 border-green-600'
                          >
                            In Stock
                          </Badge>
                        )}
                      </td>
                      <td className='p-4'>
                        <div className='flex gap-2'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() => handleEditProduct(product)}
                            disabled={loading}
                          >
                            <Edit className='h-3 w-3 mr-1' />
                            Edit
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant='destructive'
                                size='sm'
                                disabled={loading}
                              >
                                <Trash2 className='h-3 w-3 mr-1' />
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  Delete Product
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "
                                  {product.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() =>
                                    handleDeleteProduct(product._id!)
                                  }
                                  className='bg-red-600 hover:bg-red-700'
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className='max-w-4xl max-h-[90vh] overflow-y-auto'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <Package className='h-5 w-5' />
              {editingProduct ? 'Edit Product' : 'Create New Product'}
            </DialogTitle>
            <DialogDescription>
              {editingProduct
                ? 'Update the product information below.'
                : user?.entityType === 'supplier'
                  ? 'Fill in the product information below. This product will be available for purchase orders from customers.'
                  : 'Fill in the product information below.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className='space-y-6'>
            {/* Basic Information */}
            <div className='space-y-4'>
              <h3 className='text-lg font-semibold border-b pb-2'>
                Basic Information
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div className='md:col-span-2'>
                  <Label htmlFor='name' className='text-sm font-medium'>
                    Product Name *
                  </Label>
                  <Input
                    id='name'
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    disabled={loading}
                    className='mt-1'
                    placeholder='Enter product name'
                  />
                </div>

                <div className='md:col-span-2'>
                  <Label htmlFor='description' className='text-sm font-medium'>
                    Description
                  </Label>
                  <Textarea
                    id='description'
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                    disabled={loading}
                    className='mt-1'
                    placeholder='Describe your product...'
                  />
                </div>

                <div>
                  <Label htmlFor='category' className='text-sm font-medium'>
                    Category *
                  </Label>
                  {showNewCategoryInput ? (
                    <div className='space-y-2 mt-1'>
                      <Input
                        value={newCategoryInput}
                        onChange={(e) => setNewCategoryInput(e.target.value)}
                        placeholder='Enter new category name'
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newCategoryInput.trim()) {
                              setFormData({
                                ...formData,
                                category: newCategoryInput.trim(),
                              });
                              setNewCategoryInput('');
                              setShowNewCategoryInput(false);
                            }
                          }
                        }}
                        disabled={loading}
                      />
                      <div className='flex gap-2'>
                        <Button
                          type='button'
                          size='sm'
                          onClick={() => {
                            if (newCategoryInput.trim()) {
                              setFormData({
                                ...formData,
                                category: newCategoryInput.trim(),
                              });
                              setNewCategoryInput('');
                              setShowNewCategoryInput(false);
                            }
                          }}
                          disabled={loading}
                        >
                          Add Category
                        </Button>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            setShowNewCategoryInput(false);
                            setNewCategoryInput('');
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
                        if (value === 'new') {
                          setShowNewCategoryInput(true);
                        } else {
                          setFormData({ ...formData, category: value });
                        }
                      }}
                      disabled={loading}
                    >
                      <SelectTrigger className='mt-1'>
                        <SelectValue placeholder='Select category' />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                        <SelectItem
                          value='new'
                          className='text-primary font-medium'
                        >
                          + Add New Category
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {formData.category &&
                    !categories.includes(formData.category) && (
                      <p className='text-xs text-muted-foreground mt-1'>
                        New category: {formData.category}
                      </p>
                    )}
                </div>

                <div>
                  <Label htmlFor='unit' className='text-sm font-medium'>
                    Unit *
                  </Label>
                  {showNewUnitInput ? (
                    <div className='space-y-2 mt-1'>
                      <Input
                        value={newUnitInput}
                        onChange={(e) => setNewUnitInput(e.target.value)}
                        placeholder='Enter new unit name'
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            if (newUnitInput.trim()) {
                              setFormData({
                                ...formData,
                                unit: newUnitInput.trim(),
                              });
                              setNewUnitInput('');
                              setShowNewUnitInput(false);
                            }
                          }
                        }}
                        disabled={loading}
                      />
                      <div className='flex gap-2'>
                        <Button
                          type='button'
                          size='sm'
                          onClick={() => {
                            if (newUnitInput.trim()) {
                              setFormData({
                                ...formData,
                                unit: newUnitInput.trim(),
                              });
                              setNewUnitInput('');
                              setShowNewUnitInput(false);
                            }
                          }}
                          disabled={loading}
                        >
                          Add Unit
                        </Button>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            setShowNewUnitInput(false);
                            setNewUnitInput('');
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
                        if (value === 'new') {
                          setShowNewUnitInput(true);
                        } else {
                          setFormData({ ...formData, unit: value });
                        }
                      }}
                      disabled={loading}
                    >
                      <SelectTrigger className='mt-1'>
                        <SelectValue placeholder='Select unit' />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                        <SelectItem
                          value='new'
                          className='text-primary font-medium'
                        >
                          + Add New Unit
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                  {formData.unit && !units.includes(formData.unit) && (
                    <p className='text-xs text-muted-foreground mt-1'>
                      New unit: {formData.unit}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Pricing Information */}
            <div className='space-y-4'>
              <h3 className='text-lg font-semibold border-b pb-2'>
                Pricing & Inventory
              </h3>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <Label htmlFor='unitPrice' className='text-sm font-medium'>
                    Buy Price *
                  </Label>
                  <div className='relative mt-1'>
                    <div className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground'>
                      Rp
                    </div>
                    <Input
                      id='unitPrice'
                      type='number'
                      step='0.01'
                      value={formData.unitPrice}
                      onChange={(e) =>
                        setFormData({ ...formData, unitPrice: e.target.value })
                      }
                      required
                      disabled={loading}
                      className='pl-8'
                      placeholder='0'
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor='sellingPrice' className='text-sm font-medium'>
                    Sell Price *
                  </Label>
                  <div className='relative mt-1'>
                    <div className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground'>
                      Rp
                    </div>
                    <Input
                      id='sellingPrice'
                      type='number'
                      step='0.01'
                      value={formData.sellingPrice}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          sellingPrice: e.target.value,
                        })
                      }
                      required
                      disabled={loading}
                      className='pl-8'
                      placeholder='0'
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor='minimumStock' className='text-sm font-medium'>
                    Minimum Stock *
                  </Label>
                  <Input
                    id='minimumStock'
                    type='number'
                    value={formData.minimumStock}
                    onChange={(e) =>
                      setFormData({ ...formData, minimumStock: e.target.value })
                    }
                    required
                    disabled={loading}
                    className='mt-1'
                    placeholder='0'
                  />
                </div>
              </div>

              {formData.unitPrice && formData.sellingPrice && (
                <div className='bg-muted/50 p-4 rounded-lg'>
                  <div className='flex items-center gap-4 text-sm'>
                    <div>
                      <span className='text-muted-foreground'>
                        Profit Margin:{' '}
                      </span>
                      <span className='font-medium'>
                        Rp{' '}
                        {(
                          parseFloat(formData.sellingPrice || '0') -
                          parseFloat(formData.unitPrice || '0')
                        ).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className='text-muted-foreground'>Margin %: </span>
                      <span className='font-medium'>
                        {parseFloat(formData.unitPrice || '0') > 0
                          ? (
                              ((parseFloat(formData.sellingPrice || '0') -
                                parseFloat(formData.unitPrice || '0')) /
                                parseFloat(formData.unitPrice || '0')) *
                              100
                            ).toFixed(1)
                          : 0}
                        %
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {user?.entityType === 'supplier' && (
              <div className='bg-blue-50 border border-blue-200 p-4 rounded-lg'>
                <div className='flex items-center gap-2 text-blue-800'>
                  <Package className='h-4 w-4' />
                  <span className='text-sm font-medium'>
                    This product will be associated with your supplier account
                    automatically.
                  </span>
                </div>
              </div>
            )}

            <DialogFooter className='flex gap-2 pt-4 border-t'>
              <Button
                type='button'
                variant='outline'
                onClick={() => setIsFormOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={loading}>
                {loading ? (
                  <>
                    <RefreshCw className='mr-2 h-4 w-4 animate-spin' />
                    {editingProduct ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    {editingProduct ? (
                      <>
                        <Edit className='mr-2 h-4 w-4' />
                        Update Product
                      </>
                    ) : (
                      <>
                        <Plus className='mr-2 h-4 w-4' />
                        Create Product
                      </>
                    )}
                  </>
                )}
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
