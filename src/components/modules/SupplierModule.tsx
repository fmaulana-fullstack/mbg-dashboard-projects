// src/components/modules/SupplierModule.tsx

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
  Calendar,
  Truck,
  Settings,
  RefreshCw,
  CheckCircle,
  Clock,
} from "lucide-react";
import { toast, useToast } from "@/hooks/use-toast";
import {
  getSupplierPOs,
  getSupplierPOById,
  receivePO,
  getPendingPOs,
  getConfirmedPOs,
  type SupplierPO,
  type ConfirmPOData,
} from "@/services/supplierService";
import { useAuth } from "@/contexts/AuthContext";
import { usePrinterSettings } from "@/hooks/usePrinterSettings";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";

enum POStatus {
  SENT_TO_SUPPLIER = 'sent_to_supplier',
  CONFIRMED = 'confirmed',
}

const SupplierModule = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("SupplierModule");
  const { printDocument } = usePrinterSettings();

  // State management
  const [purchaseOrders, setPurchaseOrders] = useState<SupplierPO[]>([]);
  const [filteredPOs, setFilteredPOs] = useState<SupplierPO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("pending");
  
  // Form states
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);
  const [selectedPO, setSelectedPO] = useState<SupplierPO | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [detailPO, setDetailPO] = useState<SupplierPO | null>(null);

  // Auto-refresh interval
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);

  // Load data with realtime updates
  const loadData = async () => {
    try {
      await withModuleLoading(async () => {
        setError(null);
        const pos = await getSupplierPOs();
        setPurchaseOrders(pos);
        console.log('Supplier POs loaded:', pos.length);
      }, "Loading supplier data...");
    } catch (err) {
      console.error("SupplierModule: Error loading data:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to load data. Please try again.";
      setError(errorMessage);
      setPurchaseOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Setup auto-refresh
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        console.log('Auto-refreshing supplier data...');
        loadData();
      }, 30000); // Refresh every 30 seconds
      
      setRefreshInterval(interval);
      
      return () => {
        if (interval) clearInterval(interval);
      };
    } else {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        setRefreshInterval(null);
      }
    }
  }, [autoRefresh]);

  // Filter data based on search term and tab
  useEffect(() => {
    let filtered = purchaseOrders;
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter((po) =>
        po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        po.entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        po.status.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Filter by tab
    if (activeTab === "pending") {
      filtered = filtered.filter(po => po.status === 'sent_to_supplier');
    } else if (activeTab === "confirmed") {
      filtered = filtered.filter(po => po.status === 'confirmed');
    }
    
    setFilteredPOs(filtered);
  }, [searchTerm, purchaseOrders, activeTab]);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  // Handle receive PO
  const handleReceivePO = async (po: SupplierPO, confirmData: ConfirmPOData) => {
    try {
      const updatedPO = await receivePO(po._id!, confirmData);
      setPurchaseOrders(prev => prev.map(item => 
        item._id === po._id ? updatedPO : item
      ));
      toast({
        title: "Success",
        description: "PO received and confirmed successfully",
      });
      setShowReceiveDialog(false);
      setSelectedPO(null);
    } catch (error) {
      console.error("Error receiving PO:", error);
      toast({
        title: "Error",
        description: "Failed to receive PO",
        variant: "destructive",
      });
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'sent_to_supplier':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <TableSkeleton />;
  }

  if (error) {
    return (
      <div className="p-4">
        <Card>
          <CardContent>
            <div className="text-center text-red-600">
              <p>Error: {error}</p>
              <Button onClick={loadData} className="mt-2">
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Supplier Dashboard</h1>
          <p className="text-gray-600">Manage Purchase Orders and Confirmations</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? "bg-green-50 border-green-200" : ""}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`} />
            {autoRefresh ? "Auto-refresh ON" : "Auto-refresh OFF"}
          </Button>
          <Button onClick={loadData} variant="outline">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Search */}
      <div className="flex gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search by PO number, customer, or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({purchaseOrders.filter(po => po.status === 'sent_to_supplier').length})
          </TabsTrigger>
          <TabsTrigger value="confirmed">
            Confirmed ({purchaseOrders.filter(po => po.status === 'confirmed').length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All ({purchaseOrders.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Pending Purchase Orders</CardTitle>
                  <CardDescription>
                    Purchase orders waiting for your confirmation
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">PO Number</th>
                      <th className="text-left p-2">Customer</th>
                      <th className="text-left p-2">Order Date</th>
                      <th className="text-left p-2">Expected Date</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Total</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPOs.map((po) => (
                      <tr key={po._id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{po.poNumber}</td>
                        <td className="p-2">{po.entityName}</td>
                        <td className="p-2">
                          {new Date(po.orderDate).toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          {new Date(po.expectedDate).toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          <Badge className={getStatusBadgeClass(po.status)}>
                            {po.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-2">
                          Rp {po.total?.toLocaleString() || 0}
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setDetailPO(po);
                                setShowDetailDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedPO(po);
                                setShowReceiveDialog(true);
                              }}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="confirmed" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Confirmed Purchase Orders</CardTitle>
                  <CardDescription>
                    Purchase orders you have confirmed
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">PO Number</th>
                      <th className="text-left p-2">Customer</th>
                      <th className="text-left p-2">Order Date</th>
                      <th className="text-left p-2">Confirmed Date</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Total</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPOs.map((po) => (
                      <tr key={po._id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{po.poNumber}</td>
                        <td className="p-2">{po.entityName}</td>
                        <td className="p-2">
                          {new Date(po.orderDate).toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          {po.confirmedBySupplierAt ? 
                            new Date(po.confirmedBySupplierAt).toLocaleDateString() : 
                            'N/A'
                          }
                        </td>
                        <td className="p-2">
                          <Badge className={getStatusBadgeClass(po.status)}>
                            {po.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-2">
                          Rp {po.total?.toLocaleString() || 0}
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setDetailPO(po);
                                setShowDetailDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>All Purchase Orders</CardTitle>
                  <CardDescription>
                    All purchase orders assigned to you
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">PO Number</th>
                      <th className="text-left p-2">Customer</th>
                      <th className="text-left p-2">Order Date</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Total</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPOs.map((po) => (
                      <tr key={po._id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{po.poNumber}</td>
                        <td className="p-2">{po.entityName}</td>
                        <td className="p-2">
                          {new Date(po.orderDate).toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          <Badge className={getStatusBadgeClass(po.status)}>
                            {po.status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-2">
                          Rp {po.total?.toLocaleString() || 0}
                        </td>
                        <td className="p-2">
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setDetailPO(po);
                                setShowDetailDialog(true);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {po.status === 'sent_to_supplier' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedPO(po);
                                  setShowReceiveDialog(true);
                                }}
                              >
                                <CheckCircle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Receive PO Dialog */}
      <Dialog open={showReceiveDialog} onOpenChange={setShowReceiveDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Receive and Confirm PO</DialogTitle>
          </DialogHeader>
          {selectedPO && (
            <ReceivePODialog
              po={selectedPO}
              onReceive={handleReceivePO}
              onClose={() => {
                setShowReceiveDialog(false);
                setSelectedPO(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Purchase Order Details</DialogTitle>
          </DialogHeader>
          {detailPO && (
            <PODetailDialog
              po={detailPO}
              onClose={() => {
                setShowDetailDialog(false);
                setDetailPO(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Receive PO Dialog Component
const ReceivePODialog = ({ po, onReceive, onClose }: { 
  po: SupplierPO; 
  onReceive: (po: SupplierPO, data: ConfirmPOData) => Promise<void>;
  onClose: () => void;
}) => {
  const [notes, setNotes] = useState('');
  const [confirmItems, setConfirmItems] = useState<Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
  }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Initialize confirm items with original PO items
    setConfirmItems(po.items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice
    })));
  }, [po]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await onReceive(po, {
        notes,
        confirmItems
      });
    } finally {
      setLoading(false);
    }
  };

  const updateConfirmItem = (index: number, field: string, value: any) => {
    const updated = [...confirmItems];
    updated[index] = { ...updated[index], [field]: value };
    setConfirmItems(updated);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label>PO Number</Label>
        <p className="font-medium">{po.poNumber}</p>
      </div>
      
      <div>
        <Label>Customer</Label>
        <p>{po.entityName}</p>
      </div>

      <div>
        <Label>Items</Label>
        <div className="border rounded-lg p-4 space-y-2">
          {po.items.map((item, index) => (
            <div key={item.productId} className="grid grid-cols-4 gap-2 items-center">
              <div>
                <Label className="text-sm">Product</Label>
                <p className="text-sm">{item.productName}</p>
              </div>
              <div>
                <Label className="text-sm">Quantity</Label>
                <Input
                  type="number"
                  value={confirmItems[index]?.quantity || item.quantity}
                  onChange={(e) => updateConfirmItem(index, 'quantity', Number(e.target.value))}
                  min="0"
                />
              </div>
              <div>
                <Label className="text-sm">Unit Price</Label>
                <Input
                  type="number"
                  value={confirmItems[index]?.unitPrice || item.unitPrice}
                  onChange={(e) => updateConfirmItem(index, 'unitPrice', Number(e.target.value))}
                  min="0"
                />
              </div>
              <div>
                <Label className="text-sm">Total</Label>
                <p className="text-sm">
                  Rp {((confirmItems[index]?.quantity || item.quantity) * 
                      (confirmItems[index]?.unitPrice || item.unitPrice)).toLocaleString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <Label>Notes</Label>
        <Input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Additional notes..."
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Confirming..." : "Confirm PO"}
        </Button>
      </div>
    </form>
  );
};

// PO Detail Dialog Component
const PODetailDialog = ({ po, onClose }: { 
  po: SupplierPO; 
  onClose: () => void;
}) => {
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'sent_to_supplier':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>PO Number</Label>
          <p className="font-medium">{po.poNumber}</p>
        </div>
        <div>
          <Label>Status</Label>
          <Badge className={getStatusBadgeClass(po.status)}>
            {po.status.replace('_', ' ')}
          </Badge>
        </div>
        <div>
          <Label>Customer</Label>
          <p>{po.entityName}</p>
        </div>
        <div>
          <Label>Order Date</Label>
          <p>{new Date(po.orderDate).toLocaleDateString()}</p>
        </div>
        <div>
          <Label>Expected Date</Label>
          <p>{new Date(po.expectedDate).toLocaleDateString()}</p>
        </div>
        <div>
          <Label>Total Amount</Label>
          <p className="text-xl font-bold">Rp {po.total?.toLocaleString() || 0}</p>
        </div>
      </div>
      
      <div>
        <Label>Items</Label>
        <div className="border rounded-lg p-4">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left p-2">Product</th>
                <th className="text-left p-2">Quantity</th>
                <th className="text-left p-2">Unit</th>
                <th className="text-left p-2">Price</th>
                <th className="text-left p-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {po.items.map((item, index) => (
                <tr key={index} className="border-b">
                  <td className="p-2">{item.productName}</td>
                  <td className="p-2">{item.quantity}</td>
                  <td className="p-2">{item.unit}</td>
                  <td className="p-2">Rp {item.unitPrice?.toLocaleString() || 0}</td>
                  <td className="p-2">Rp {item.totalPrice?.toLocaleString() || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {po.notes && (
        <div>
          <Label>Notes</Label>
          <p className="text-sm text-gray-600">{po.notes}</p>
        </div>
      )}
      
      <div className="flex justify-end">
        <Button onClick={onClose}>Close</Button>
      </div>
    </div>
  );
};

export default function SupplierModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <SupplierModule />
    </ErrorBoundary>
  );
} 