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
  Plus,
  Edit,
  Trash2,
  FileText,
  CheckCircle,
  Truck,
  Eye,
  RefreshCw,
  Printer,
  Search,
  Filter,
  Download,
  QrCode,
  MapPin,
  User,
  Calendar,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";
import { getAuthHeaders } from "@/utils/auth";
import { TableSkeleton } from "@/components/ui/loading";
import { ProgressLoading } from "@/components/ui/loading";
import { LoadingSpinner } from "@/components/ui/loading";
import { deliveryNoteService, DeliveryNote as DeliveryNoteType } from "@/services/deliveryNoteService";
import { getSalesOrders, SalesOrder as SalesOrderType } from "@/services/salesOrderService";
import { getProducts } from "@/services/productService";
import { getWarehouses } from "@/services/warehouseService";
import { Product as ProductType, Warehouse as WarehouseType } from "@/lib/db";

// Types
interface DeliveryNote {
  _id: string;
  dnNumber: string;
  soId: string;
  entityId: string;
  entityType: 'KOPERASI' | 'DAPUR' | 'SUPPLIER' | 'SEKOLAH';
  warehouseId: string;
  deliveryDate: Date;
  driverId: string;
  driverName: string;
  vehicleNumber: string;
  status: 'draft' | 'sent_to_dapur' | 'received_by_dapur' | 'completed' | 'cancelled';
  items: {
    productId: string;
    productName?: string;
    quantity: number;
    unit: string;
    deliveredQuantity: number;
    batchNumber: string;
  }[];
  qrCode: string;
  deliveryAddress: string;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  isActive: boolean;
  inventoryUpdated: boolean;
  referenceId?: string;
  sourceSOId?: string;
  sentToDapurAt?: Date;
  receivedByDapurAt?: Date;
  statusHistory: {
    status: string;
    by: string;
    at: Date;
    notes: string;
  }[];
}

interface SalesOrder {
  _id: string;
  soNumber: string;
  entityId: string;
  entityType: string;
  orderDate: Date;
  deliveryDate: Date;
  status: string;
  items: {
    productId: string;
    productName?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
    deliveredQuantity: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryAddress: string;
  notes: string;
}

interface Product {
  _id: string;
  name: string;
  sku: string;
  unit: string;
}

interface Warehouse {
  _id: string;
  name: string;
  address: string;
}

const DeliveryNoteModule = () => {
  const [deliveryNotes, setDeliveryNotes] = useState<DeliveryNoteType[]>([]);
  const [salesOrders, setSalesOrders] = useState<SalesOrderType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [warehouses, setWarehouses] = useState<WarehouseType[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Dialog states
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedDeliveryNote, setSelectedDeliveryNote] = useState<DeliveryNote | null>(null);
  const [deletingDeliveryNoteId, setDeletingDeliveryNoteId] = useState<string | null>(null);
  
  // Form states
  const [formData, setFormData] = useState({
    soId: '',
    warehouseId: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    driverId: '',
    driverName: '',
    vehicleNumber: '',
    deliveryAddress: '',
    notes: '',
    items: [] as any[]
  });

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');

  const { toast } = useToast();
  const { user } = useAuth();
  const { withModuleLoading } = useModuleLoading("Delivery Note Management");
  const { printDocument } = usePrinterSettings();

  // Load data
  const loadData = useCallback(async () => {
    try {
      setError(null);
      setProgress(0);
      setLoading(true);
      
      console.log('DeliveryNoteModule: Starting data load...');
      setProgress(20);

      // Load delivery notes
      const dnData = await deliveryNoteService.getDeliveryNotes();
      setDeliveryNotes(dnData);
      setProgress(40);

      // Load sales orders
      try {
        const soData = await getSalesOrders();
        setSalesOrders(soData);
      } catch (error) {
        console.warn('Failed to load sales orders:', error);
      }
      setProgress(60);

      // Load products
      try {
        const productData = await getProducts();
        setProducts(productData);
      } catch (error) {
        console.warn('Failed to load products:', error);
      }
      setProgress(80);

      // Load warehouses
      try {
        const warehouseData = await getWarehouses();
        setWarehouses(warehouseData);
      } catch (error) {
        console.warn('Failed to load warehouses:', error);
      }
      setProgress(100);

      console.log('DeliveryNoteModule: Data loading completed successfully');

    } catch (error: any) {
      console.error('DeliveryNoteModule: Error loading data:', error);
      setError('Failed to load delivery note data. Please try again.');
      toast({
        title: "Error",
        description: error?.message || "Failed to load delivery notes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }, [toast]);

  // Refresh data
  const refreshData = async () => {
    setRefreshing(true);
    try {
      await loadData();
      toast({
        title: "Success",
        description: "Delivery note data refreshed successfully",
      });
    } catch (error) {
      console.error('DeliveryNoteModule: Error refreshing data:', error);
      toast({
        title: "Error",
        description: "Failed to refresh delivery note data",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Create delivery note
  const createDeliveryNote = async () => {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch('/api/delivery-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to create delivery note');
      }

      const newDeliveryNote = await response.json();
      setDeliveryNotes(prev => [...prev, newDeliveryNote]);
      setCreateDialogOpen(false);
      resetForm();
      
      toast({
        title: "Success",
        description: "Delivery note created successfully",
      });
    } catch (error: any) {
      console.error('Error creating delivery note:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to create delivery note",
        variant: "destructive",
      });
    }
  };

  // Update delivery note
  const updateDeliveryNote = async () => {
    if (!selectedDeliveryNote) return;

    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`/api/delivery-notes/${selectedDeliveryNote._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to update delivery note');
      }

      const updatedDeliveryNote = await response.json();
      setDeliveryNotes(prev => 
        prev.map(dn => dn._id === selectedDeliveryNote._id ? updatedDeliveryNote : dn)
      );
      setEditDialogOpen(false);
      resetForm();
      
      toast({
        title: "Success",
        description: "Delivery note updated successfully",
      });
    } catch (error: any) {
      console.error('Error updating delivery note:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to update delivery note",
        variant: "destructive",
      });
    }
  };

  // Delete delivery note
  const deleteDeliveryNote = async (id: string) => {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`/api/delivery-notes/${id}`, {
        method: 'DELETE',
        headers: {
          ...authHeaders
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete delivery note');
      }

      setDeliveryNotes(prev => prev.filter(dn => dn._id !== id));
      setDeletingDeliveryNoteId(null);
      
      toast({
        title: "Success",
        description: "Delivery note deleted successfully",
      });
    } catch (error: any) {
      console.error('Error deleting delivery note:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to delete delivery note",
        variant: "destructive",
      });
    }
  };

  // Update status
  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`/api/delivery-notes/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      const updatedDeliveryNote = await response.json();
      setDeliveryNotes(prev => 
        prev.map(dn => dn._id === id ? updatedDeliveryNote : dn)
      );
      
      toast({
        title: "Success",
        description: `Status updated to ${newStatus}`,
      });
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to update status",
        variant: "destructive",
      });
    }
  };

  // Print delivery note
  const handlePrintDeliveryNote = async (deliveryNote: DeliveryNoteType) => {
    try {
      const printData = {
        ...deliveryNote,
        documentType: 'delivery_note',
        title: 'DELIVERY NOTE',
        number: deliveryNote.dnNumber,
        date: deliveryNote.deliveryDate,
        customerName: deliveryNote.deliveryAddress,
        items: deliveryNote.items.map(item => ({
          productName: item.productName || 'Unknown Product',
          quantity: item.quantity,
          deliveredQuantity: item.deliveredQuantity,
          unit: item.unit,
          batchNumber: item.batchNumber
        }))
      };

      await printDocument('delivery_note', printData);
      
      toast({
        title: "Success",
        description: "Delivery note printed successfully",
      });
    } catch (error: any) {
      console.error('Error printing delivery note:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to print delivery note",
        variant: "destructive",
      });
    }
  };

  // Generate from SO
  const generateFromSO = async (soId: string) => {
    try {
      const authHeaders = getAuthHeaders();
      const response = await fetch(`/api/delivery-notes/generate-from-so/${soId}`, {
        method: 'POST',
        headers: {
          ...authHeaders
        }
      });

      if (!response.ok) {
        throw new Error('Failed to generate delivery note from SO');
      }

      const newDeliveryNote = await response.json();
      setDeliveryNotes(prev => [...prev, newDeliveryNote.deliveryNote]);
      
      toast({
        title: "Success",
        description: "Delivery note generated from SO successfully",
      });
    } catch (error: any) {
      console.error('Error generating delivery note from SO:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to generate delivery note from SO",
        variant: "destructive",
      });
    }
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      soId: '',
      warehouseId: '',
      deliveryDate: new Date().toISOString().split('T')[0],
      driverId: '',
      driverName: '',
      vehicleNumber: '',
      deliveryAddress: '',
      notes: '',
      items: []
    });
    setSelectedDeliveryNote(null);
  };

  // Filter delivery notes
  const filteredDeliveryNotes = deliveryNotes.filter(dn => {
    const matchesSearch = dn.dnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dn.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         dn.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || dn.status === statusFilter;
    const matchesEntity = entityFilter === 'all' || dn.entityType === entityFilter;
    
    return matchesSearch && matchesStatus && matchesEntity;
  });

  // Helper functions
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'draft': return 'secondary';
      case 'sent_to_dapur': return 'default';
      case 'received_by_dapur': return 'default';
      case 'completed': return 'default';
      case 'cancelled': return 'destructive';
      default: return 'secondary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Draft';
      case 'sent_to_dapur': return 'Sent to Dapur';
      case 'received_by_dapur': return 'Received by Dapur';
      case 'completed': return 'Completed';
      case 'cancelled': return 'Cancelled';
      default: return status;
    }
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('id-ID');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Loading Delivery Notes...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-sm text-muted-foreground">{progress}%</span>
              </div>
              <TableSkeleton />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Truck className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold mb-2 text-red-600">Error loading delivery notes</h3>
              <p className="text-muted-foreground mb-4">{error}</p>
              <div className="flex gap-2 justify-center">
                <Button onClick={loadData} variant="outline">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                <Button onClick={refreshData} variant="outline" disabled={refreshing}>
                  <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Delivery Note Management
              </CardTitle>
              <CardDescription>
                Manage delivery notes and track deliveries
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={refreshData}
                disabled={refreshing}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh'}
              </Button>
              <Button onClick={() => setCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create DN
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search DN, driver, vehicle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent_to_dapur">Sent to Dapur</SelectItem>
                <SelectItem value="received_by_dapur">Received by Dapur</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={entityFilter} onValueChange={setEntityFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by entity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Entities</SelectItem>
                <SelectItem value="KOPERASI">Koperasi</SelectItem>
                <SelectItem value="DAPUR">Dapur</SelectItem>
                <SelectItem value="SUPPLIER">Supplier</SelectItem>
                <SelectItem value="SEKOLAH">Sekolah</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-sm text-muted-foreground flex items-center justify-end">
              {filteredDeliveryNotes.length} of {deliveryNotes.length} delivery notes
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delivery Notes Table */}
      <Card>
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">DN Number</th>
                  <th className="text-left p-2">SO Number</th>
                  <th className="text-left p-2">Driver</th>
                  <th className="text-left p-2">Vehicle</th>
                  <th className="text-left p-2">Delivery Date</th>
                  <th className="text-left p-2">Status</th>
                  <th className="text-left p-2">Entity</th>
                  <th className="text-left p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeliveryNotes.map((dn) => (
                  <tr key={dn._id} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium">{dn.dnNumber}</td>
                    <td className="p-2">{dn.soId}</td>
                    <td className="p-2">{dn.driverName}</td>
                    <td className="p-2">{dn.vehicleNumber}</td>
                    <td className="p-2">{formatDate(dn.deliveryDate)}</td>
                    <td className="p-2">
                      <Badge variant={getStatusBadgeVariant(dn.status)}>
                        {getStatusText(dn.status)}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <Badge variant="outline">{dn.entityType}</Badge>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedDeliveryNote(dn);
                            setDetailDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handlePrintDeliveryNote(dn)}
                        >
                          <Printer className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedDeliveryNote(dn);
                            setFormData({
                              soId: dn.soId,
                              warehouseId: dn.warehouseId,
                              deliveryDate: new Date(dn.deliveryDate).toISOString().split('T')[0],
                              driverId: dn.driverId,
                              driverName: dn.driverName,
                              vehicleNumber: dn.vehicleNumber,
                              deliveryAddress: dn.deliveryAddress,
                              notes: dn.notes,
                              items: dn.items
                            });
                            setEditDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingDeliveryNoteId(dn._id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Delivery Note</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this delivery note? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteDeliveryNote(dn._id)}
                                className="bg-red-600 hover:bg-red-700"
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
            {filteredDeliveryNotes.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Truck className="mx-auto h-12 w-12 mb-4" />
                <p>No delivery notes found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Delivery Note Details</DialogTitle>
          </DialogHeader>
          {selectedDeliveryNote && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>DN Number</Label>
                  <p className="font-semibold">{selectedDeliveryNote.dnNumber}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge variant={getStatusBadgeVariant(selectedDeliveryNote.status)}>
                    {getStatusText(selectedDeliveryNote.status)}
                  </Badge>
                </div>
                <div>
                  <Label>SO Number</Label>
                  <p>{selectedDeliveryNote.soId}</p>
                </div>
                <div>
                  <Label>Entity Type</Label>
                  <p>{selectedDeliveryNote.entityType}</p>
                </div>
                <div>
                  <Label>Driver Name</Label>
                  <p>{selectedDeliveryNote.driverName}</p>
                </div>
                <div>
                  <Label>Vehicle Number</Label>
                  <p>{selectedDeliveryNote.vehicleNumber}</p>
                </div>
                <div>
                  <Label>Delivery Date</Label>
                  <p>{formatDate(selectedDeliveryNote.deliveryDate)}</p>
                </div>
                <div>
                  <Label>Created At</Label>
                  <p>{formatDate(selectedDeliveryNote.createdAt)}</p>
                </div>
                {selectedDeliveryNote.deliveryAddress && (
                  <div className="col-span-2">
                    <Label>Delivery Address</Label>
                    <p>{selectedDeliveryNote.deliveryAddress}</p>
                  </div>
                )}
                {selectedDeliveryNote.notes && (
                  <div className="col-span-2">
                    <Label>Notes</Label>
                    <p>{selectedDeliveryNote.notes}</p>
                  </div>
                )}
              </div>

              {/* Items Table */}
              <div>
                <Label>Items</Label>
                <div className="overflow-x-auto mt-2">
                  <table className="w-full border">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left p-2 border">Product</th>
                        <th className="text-left p-2 border">Quantity</th>
                        <th className="text-left p-2 border">Delivered</th>
                        <th className="text-left p-2 border">Unit</th>
                        <th className="text-left p-2 border">Batch Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedDeliveryNote.items.map((item, index) => (
                        <tr key={index}>
                          <td className="p-2 border">{item.productName || 'Unknown Product'}</td>
                          <td className="p-2 border">{item.quantity}</td>
                          <td className="p-2 border">{item.deliveredQuantity}</td>
                          <td className="p-2 border">{item.unit}</td>
                          <td className="p-2 border">{item.batchNumber}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Status History */}
              {selectedDeliveryNote.statusHistory && selectedDeliveryNote.statusHistory.length > 0 && (
                <div>
                  <Label>Status History</Label>
                  <div className="space-y-2 mt-2">
                    {selectedDeliveryNote.statusHistory.map((history, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <div>
                          <span className="font-medium">{history.status}</span>
                          <span className="text-sm text-muted-foreground ml-2">by {history.by}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {formatDate(history.at)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Delivery Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Sales Order</Label>
                <Select value={formData.soId} onValueChange={(value) => setFormData(prev => ({ ...prev, soId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select SO" />
                  </SelectTrigger>
                  <SelectContent>
                    {salesOrders.filter((so) => so.isActive !== false).map((so) => (
                      <SelectItem key={so._id} value={so._id}>
                        {so.soNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Warehouse</Label>
                <Select value={formData.warehouseId} onValueChange={(value) => setFormData(prev => ({ ...prev, warehouseId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((warehouse) => (
                      <SelectItem key={warehouse._id} value={warehouse._id}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Delivery Date</Label>
                <Input
                  type="date"
                  value={formData.deliveryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Driver ID</Label>
                <Input
                  value={formData.driverId}
                  onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
                  placeholder="Driver ID"
                />
              </div>
              <div>
                <Label>Driver Name</Label>
                <Input
                  value={formData.driverName}
                  onChange={(e) => setFormData(prev => ({ ...prev, driverName: e.target.value }))}
                  placeholder="Driver name"
                />
              </div>
              <div>
                <Label>Vehicle Number</Label>
                <Input
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicleNumber: e.target.value }))}
                  placeholder="Vehicle number"
                />
              </div>
            </div>
            <div>
              <Label>Delivery Address</Label>
              <Input
                value={formData.deliveryAddress}
                onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                placeholder="Delivery address"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Notes"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={createDeliveryNote}>
                Create Delivery Note
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Delivery Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Sales Order</Label>
                <Select value={formData.soId} onValueChange={(value) => setFormData(prev => ({ ...prev, soId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select SO" />
                  </SelectTrigger>
                  <SelectContent>
                    {salesOrders.filter((so) => so.isActive !== false).map((so) => (
                      <SelectItem key={so._id} value={so._id}>
                        {so.soNumber}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Warehouse</Label>
                <Select value={formData.warehouseId} onValueChange={(value) => setFormData(prev => ({ ...prev, warehouseId: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select warehouse" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.map((warehouse) => (
                      <SelectItem key={warehouse._id} value={warehouse._id}>
                        {warehouse.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Delivery Date</Label>
                <Input
                  type="date"
                  value={formData.deliveryDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, deliveryDate: e.target.value }))}
                />
              </div>
              <div>
                <Label>Driver ID</Label>
                <Input
                  value={formData.driverId}
                  onChange={(e) => setFormData(prev => ({ ...prev, driverId: e.target.value }))}
                  placeholder="Driver ID"
                />
              </div>
              <div>
                <Label>Driver Name</Label>
                <Input
                  value={formData.driverName}
                  onChange={(e) => setFormData(prev => ({ ...prev, driverName: e.target.value }))}
                  placeholder="Driver name"
                />
              </div>
              <div>
                <Label>Vehicle Number</Label>
                <Input
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicleNumber: e.target.value }))}
                  placeholder="Vehicle number"
                />
              </div>
            </div>
            <div>
              <Label>Delivery Address</Label>
              <Input
                value={formData.deliveryAddress}
                onChange={(e) => setFormData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                placeholder="Delivery address"
              />
            </div>
            <div>
              <Label>Notes</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Notes"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={updateDeliveryNote}>
                Update Delivery Note
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DeliveryNoteModule; 