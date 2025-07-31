import React, { useEffect, useState } from 'react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  RefreshCw,
  Eye,
  DollarSign,
  Calendar,
  FileText,
  Edit,
  CornerDownLeft,
  Trash2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  getARData,
  ARAPItem,
  updateARAPStatus,
  deleteARAP,
} from '@/services/arapService';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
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
} from '../ui/alert-dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import InvoiceReturnForm from '../forms/InvoiceReturnForm';
import { useAuth } from '@/contexts/AuthContext';
import { useModuleLoading } from '@/hooks/useNavigationLoading';
import { TableSkeleton } from '@/components/ui/loading';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { getSuppliers } from '@/services/supplierService';
import { getKoperasis } from '@/services/koperasiService';
import { getDapurs } from '@/services/dapurService';
import { getSekolahs } from '@/services/sekolahService';
import { getPurchaseOrders } from '@/services/purchaseOrderService';
import { getSalesOrders } from '@/services/salesOrderService';
import { getInvoices } from '@/services/invoiceService';

// AR Item type based on API response
type ARItem = ARAPItem & {
  type: 'AR';
  entityType?: string;
};

const AccountsReceivableModule = () => {
  const [arList, setArList] = useState<ARItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAR, setSelectedAR] = useState<ARItem | null>(null);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [returnDialogOpen, setReturnDialogOpen] = useState(false);
  const [deletingARId, setDeletingARId] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<
    'unpaid' | 'partial' | 'paid'
  >('unpaid');
  const [updatePaidAmount, setUpdatePaidAmount] = useState<number>(0);

  // Entity data for name resolution
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [koperasis, setKoperasis] = useState<any[]>([]);
  const [dapurs, setDapurs] = useState<any[]>([]);
  const [sekolahs, setSekolahs] = useState<any[]>([]);

  // Reference data for name resolution
  const [purchaseOrders, setPurchaseOrders] = useState<any[]>([]);
  const [salesOrders, setSalesOrders] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading('Accounts Receivable');

  useEffect(() => {
    loadARData();
  }, []);

  const loadARData = async () => {
    try {
      await withModuleLoading(async () => {
        setError(null);

        // Load entity data and reference data for name resolution
        const [
          arData,
          suppliersData,
          koperasisData,
          dapursData,
          sekolahsData,
          purchaseOrdersData,
          salesOrdersData,
          invoicesData,
        ] = await Promise.all([
          getARData(),
          getSuppliers().catch(() => []),
          getKoperasis().catch(() => []),
          getDapurs().catch(() => []),
          getSekolahs().catch(() => []),
          getPurchaseOrders().catch(() => []),
          getSalesOrders().catch(() => []),
          getInvoices().catch(() => []),
        ]);

        // Set entity data
        setSuppliers(suppliersData);
        setKoperasis(koperasisData);
        setDapurs(dapursData);
        setSekolahs(sekolahsData);

        // Set reference data
        setPurchaseOrders(purchaseOrdersData);
        setSalesOrders(salesOrdersData);
        setInvoices(invoicesData);

        // Validate and set AR data
        if (Array.isArray(arData)) {
          // Filter agar hanya type AR
          const filteredARData = (arData as ARAPItem[]).filter(
            (item) => item.type === 'AR'
          ) as ARItem[];
          setArList(filteredARData);
        } else {
          console.error(
            'AccountsReceivableModule: Invalid AR data format:',
            arData
          );
          setArList([]);
          throw new Error('Invalid AR data format received from server');
        }
      }, 'Loading accounts receivable data...');
    } catch (err) {
      console.error('AccountsReceivableModule: Error loading data:', err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Failed to load accounts receivable data';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get reference name by type and ID
  const getReferenceName = (referenceType: string, referenceId: string) => {
    if (!referenceType || !referenceId) return 'Unknown Reference';

    try {
      switch (referenceType.toUpperCase()) {
        case 'PO':
          // Look for purchase order
          const po = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (po) {
            return `PO: ${po.poNumber || po.number || 'Unknown'}`;
          }
          break;

        case 'SO':
          // Look for sales order
          const so = salesOrders.find(
            (s: any) => s._id === referenceId || s.id === referenceId
          );
          if (so) {
            return `SO: ${so.soNumber || so.number || 'Unknown'}`;
          }
          break;

        case 'INVOICE':
          // Look for invoice
          const invoice = invoices.find(
            (i: any) => i._id === referenceId || i.id === referenceId
          );
          if (invoice) {
            return `Invoice: ${invoice.invoiceNumber || invoice.number || 'Unknown'}`;
          }
          break;

        case 'PURCHASEORDER':
          // Look for purchase order (alternative name)
          const po2 = purchaseOrders.find(
            (p: any) => p._id === referenceId || p.id === referenceId
          );
          if (po2) {
            return `PO: ${po2.poNumber || po2.number || 'Unknown'}`;
          }
          break;

        default:
          break;
      }

      // If not found, return reference type with truncated ID
      return `${referenceType}: ${referenceId.slice(-8)}`;
    } catch (error) {
      console.log(
        'AccountsReceivableModule: Error getting reference name:',
        error
      );
      return `${referenceType}: ${referenceId.slice(-8)}`;
    }
  };

  // Helper function to get entity name by ID and type
  const getEntityName = (entityId: string, entityType?: string) => {
    if (!entityId) return 'Unknown Entity';

    // Try to find entity in different arrays based on entityType or by searching all
    if (entityType) {
      switch (entityType.toLowerCase()) {
        case 'supplier':
          const supplier = suppliers.find(
            (s) => s._id === entityId || s.id === entityId
          );
          return supplier?.name || `Supplier ${entityId.slice(-8)}`;
        case 'koperasi':
          const koperasi = koperasis.find(
            (k) => k._id === entityId || k.id === entityId
          );
          return koperasi?.name || `Koperasi ${entityId.slice(-8)}`;
        case 'dapur':
          const dapur = dapurs.find(
            (d) => d._id === entityId || d.id === entityId
          );
          return dapur?.name || `Dapur ${entityId.slice(-8)}`;
        case 'sekolah':
          const sekolah = sekolahs.find(
            (s) => s._id === entityId || s.id === entityId
          );
          return sekolah?.name || `Sekolah ${entityId.slice(-8)}`;
        default:
          break;
      }
    }

    // Fallback: search in all entity arrays
    const supplier = suppliers.find(
      (s) => s._id === entityId || s.id === entityId
    );
    if (supplier) return supplier.name;

    const koperasi = koperasis.find(
      (k) => k._id === entityId || k.id === entityId
    );
    if (koperasi) return koperasi.name;

    const dapur = dapurs.find((d) => d._id === entityId || d.id === entityId);
    if (dapur) return dapur.name;

    const sekolah = sekolahs.find(
      (s) => s._id === entityId || s.id === entityId
    );
    if (sekolah) return sekolah.name;

    // If not found, return truncated ID
    return `Entity ${entityId.slice(-8)}`;
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'partial':
        return 'secondary';
      case 'unpaid':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Lunas';
      case 'partial':
        return 'Sebagian Dibayar';
      case 'unpaid':
        return 'Belum Lunas';
      default:
        return status;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const calculateRemainingAmount = (amount: number, paidAmount: number) => {
    return amount - paidAmount;
  };

  const handleUpdateStatus = async () => {
    if (!selectedAR) return;

    try {
      const result = await updateARAPStatus(
        selectedAR._id,
        updateStatus,
        updatePaidAmount
      );
      if (result) {
        toast({
          title: 'Success',
          description: 'AR status updated successfully.',
        });
        setUpdateDialogOpen(false);
        loadARData(); // Reload data
      } else {
        toast({
          title: 'Error',
          description: 'Failed to update AR status.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update AR status.',
        variant: 'destructive',
      });
    }
  };

  const openUpdateDialog = (ar: ARItem) => {
    setSelectedAR(ar);
    setUpdateStatus(ar.status);
    setUpdatePaidAmount(ar.paidAmount);
    setUpdateDialogOpen(true);
  };

  const openDetailDialog = (ar: ARItem) => {
    setSelectedAR(ar);
    setDetailDialogOpen(true);
  };

  const openReturnDialog = (ar: ARItem) => {
    setSelectedAR(ar);
    setReturnDialogOpen(true);
  };

  const handleDelete = async (ar: ARItem) => {
    try {
      setDeletingARId(ar._id);
      const success = await deleteARAP(ar._id);

      if (success) {
        toast({
          title: 'Success',
          description: 'AR item deleted successfully.',
        });
        loadARData(); // Reload data
      } else {
        toast({
          title: 'Error',
          description: 'Failed to delete AR item.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete AR item.',
        variant: 'destructive',
      });
    } finally {
      setDeletingARId(null);
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle className='flex items-center gap-2'>
              <DollarSign className='h-5 w-5' />
              Accounts Receivable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableSkeleton rows={5} columns={9} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className='text-center py-8'>
        <CardContent>
          <DollarSign className='mx-auto h-12 w-12 text-muted-foreground mb-4' />
          <h3 className='text-lg font-semibold mb-2'>
            Error loading accounts receivable data
          </h3>
          <p className='text-muted-foreground mb-4'>{error}</p>
          <Button onClick={loadARData} variant='outline'>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'>
            <DollarSign className='h-5 w-5 text-green-600' />
            Accounts Receivable
          </CardTitle>
          <CardDescription>
            Daftar piutang usaha dari pelanggan dan sekolah
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='flex justify-between items-center mb-6'>
            <div className='flex gap-4'>
              <div className='text-sm'>
                <span className='text-gray-500'>Total AR: </span>
                <span className='font-semibold'>
                  {formatCurrency(
                    arList.reduce((sum, ar) => sum + ar.amount, 0)
                  )}
                </span>
              </div>
              <div className='text-sm'>
                <span className='text-gray-500'>Total Paid: </span>
                <span className='font-semibold text-green-600'>
                  {formatCurrency(
                    arList.reduce((sum, ar) => sum + ar.paidAmount, 0)
                  )}
                </span>
              </div>
              <div className='text-sm'>
                <span className='text-gray-500'>Outstanding: </span>
                <span className='font-semibold text-red-600'>
                  {formatCurrency(
                    arList.reduce(
                      (sum, ar) =>
                        sum +
                        calculateRemainingAmount(ar.amount, ar.paidAmount),
                      0
                    )
                  )}
                </span>
              </div>
            </div>
            <Button variant='outline' onClick={loadARData}>
              <RefreshCw className='mr-2 h-4 w-4' /> Refresh
            </Button>
          </div>

          {error && (
            <div className='mb-4 p-3 bg-red-50 border border-red-200 rounded-md'>
              <p className='text-red-600 text-sm'>{error}</p>
            </div>
          )}

          <div className='overflow-x-auto'>
            <table className='min-w-full border text-sm'>
              <thead>
                <tr className='bg-gray-50'>
                  <th className='px-3 py-2 border text-left'>Reference</th>
                  <th className='px-3 py-2 border text-left'>Entity</th>
                  <th className='px-3 py-2 border text-left'>Amount</th>
                  <th className='px-3 py-2 border text-left'>Paid</th>
                  <th className='px-3 py-2 border text-left'>Remaining</th>
                  <th className='px-3 py-2 border text-left'>Due Date</th>
                  <th className='px-3 py-2 border text-left'>Status</th>
                  <th className='px-3 py-2 border text-left'>Created</th>
                  <th className='px-3 py-2 border text-left'>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className='text-center py-8'>
                      <div className='flex items-center justify-center'>
                        <div className='animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600'></div>
                        <span className='ml-2'>Loading...</span>
                      </div>
                    </td>
                  </tr>
                ) : arList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className='text-center py-8 text-gray-500'>
                      Tidak ada data piutang
                    </td>
                  </tr>
                ) : (
                  arList.map((ar) => (
                    <tr key={ar._id} className='hover:bg-gray-50'>
                      <td className='px-3 py-2 border'>
                        <div className='flex items-center gap-2'>
                          <FileText className='h-4 w-4 text-gray-400' />
                          <div>
                            <div className='font-medium'>
                              {getReferenceName(
                                ar.referenceType,
                                ar.referenceId
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='font-medium'>
                          {getEntityName(ar.entityId, ar.entityType)}
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='font-semibold text-green-600'>
                          {formatCurrency(ar.amount)}
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='text-green-600'>
                          {formatCurrency(ar.paidAmount)}
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='font-semibold text-red-600'>
                          {formatCurrency(
                            calculateRemainingAmount(ar.amount, ar.paidAmount)
                          )}
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='flex items-center gap-1'>
                          <Calendar className='h-3 w-3 text-gray-400' />
                          <span>{formatDate(ar.dueDate)}</span>
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <Badge variant={getStatusBadgeVariant(ar.status)}>
                          {getStatusText(ar.status)}
                        </Badge>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='text-xs text-gray-500'>
                          {formatDate(ar.createdAt)}
                        </div>
                      </td>
                      <td className='px-3 py-2 border'>
                        <div className='flex flex-col gap-1'>
                          <div className='flex gap-1'>
                            <Button
                              size='sm'
                              variant='outline'
                              onClick={() => openDetailDialog(ar)}
                              className='flex-1'
                            >
                              <Eye className='h-3 w-3 mr-1' /> Detail
                            </Button>
                            <Button
                              size='sm'
                              variant='outline'
                              onClick={() => openUpdateDialog(ar)}
                              className='flex-1'
                            >
                              <Edit className='h-3 w-3 mr-1' /> Update
                            </Button>
                          </div>
                          <div className='flex gap-1'>
                            <Button
                              size='sm'
                              variant='outline'
                              className='text-orange-600 hover:text-orange-700 flex-1'
                              onClick={() => openReturnDialog(ar)}
                            >
                              <CornerDownLeft className='h-3 w-3 mr-1' /> Credit
                              Note
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size='sm'
                                  variant='destructive'
                                  disabled={deletingARId === ar._id}
                                  className='flex-1'
                                >
                                  {deletingARId === ar._id ? (
                                    <div className='animate-spin rounded-full h-3 w-3 border-b-2 border-white'></div>
                                  ) : (
                                    <>
                                      <Trash2 className='h-3 w-3 mr-1' /> Delete
                                    </>
                                  )}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete AR Item
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this AR
                                    item? This action cannot be undone and will
                                    permanently remove the item from the system.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <div className='py-4'>
                                  <div className='bg-gray-50 p-3 rounded-md'>
                                    <p className='text-sm font-medium'>
                                      AR Details:
                                    </p>
                                    <p className='text-sm text-gray-600'>
                                      Reference: {ar.referenceType} -{' '}
                                      {ar.referenceId}
                                    </p>
                                    <p className='text-sm text-gray-600'>
                                      Entity:{' '}
                                      {getEntityName(
                                        ar.entityId,
                                        ar.entityType
                                      )}
                                    </p>
                                    <p className='text-sm text-gray-600'>
                                      Amount: {formatCurrency(ar.amount)}
                                    </p>
                                    <p className='text-sm text-gray-600'>
                                      Status: {getStatusText(ar.status)}
                                    </p>
                                  </div>
                                  <div className='mt-3 p-3 bg-red-50 border border-red-200 rounded-md'>
                                    <p className='text-sm text-red-700'>
                                      <strong>Warning:</strong> Deleting this AR
                                      item will remove all associated data and
                                      cannot be recovered.
                                    </p>
                                  </div>
                                </div>
                                <AlertDialogFooter>
                                  <AlertDialogCancel
                                    disabled={deletingARId === ar._id}
                                  >
                                    Cancel
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(ar)}
                                    disabled={deletingARId === ar._id}
                                    className='bg-red-600 hover:bg-red-700'
                                  >
                                    {deletingARId === ar._id ? (
                                      <>
                                        <div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
                                        Deleting...
                                      </>
                                    ) : (
                                      'Delete'
                                    )}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Update Status Dialog */}
      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update AR Status</DialogTitle>
          </DialogHeader>
          <div className='space-y-4'>
            <div>
              <Label>Status</Label>
              <Select
                value={updateStatus}
                onValueChange={(value: 'unpaid' | 'partial' | 'paid') =>
                  setUpdateStatus(value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='unpaid'>Unpaid</SelectItem>
                  <SelectItem value='partial'>Partial</SelectItem>
                  <SelectItem value='paid'>Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Paid Amount</Label>
              <Input
                type='number'
                value={updatePaidAmount}
                onChange={(e) => setUpdatePaidAmount(Number(e.target.value))}
                placeholder='Enter paid amount'
              />
            </div>
            <div className='flex justify-end gap-2'>
              <Button
                variant='outline'
                onClick={() => setUpdateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdateStatus}>Update Status</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <DollarSign className='h-5 w-5 text-green-600' />
              AR Detail
            </DialogTitle>
          </DialogHeader>
          {selectedAR && (
            <div className='space-y-6'>
              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Reference Type
                  </Label>
                  <p className='text-lg font-semibold'>
                    {selectedAR.referenceType}
                  </p>
                </div>

                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Entity
                  </Label>
                  <p className='text-lg font-semibold'>
                    {getEntityName(selectedAR.entityId, selectedAR.entityType)}
                  </p>
                </div>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Status
                  </Label>
                  <Badge
                    variant={getStatusBadgeVariant(selectedAR.status)}
                    className='text-sm'
                  >
                    {getStatusText(selectedAR.status)}
                  </Badge>
                </div>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Total Amount
                  </Label>
                  <p className='text-xl font-bold text-green-600'>
                    {formatCurrency(selectedAR.amount)}
                  </p>
                </div>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Paid Amount
                  </Label>
                  <p className='text-xl font-bold text-green-600'>
                    {formatCurrency(selectedAR.paidAmount)}
                  </p>
                </div>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Remaining Amount
                  </Label>
                  <p className='text-xl font-bold text-red-600'>
                    {formatCurrency(
                      calculateRemainingAmount(
                        selectedAR.amount,
                        selectedAR.paidAmount
                      )
                    )}
                  </p>
                </div>
                <div>
                  <Label className='text-sm font-medium text-gray-500'>
                    Due Date
                  </Label>
                  <p className='text-lg font-semibold'>
                    {formatDate(selectedAR.dueDate)}
                  </p>
                </div>
              </div>

              <div className='border-t pt-4'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <Label className='text-sm font-medium text-gray-500'>
                      Created At
                    </Label>
                    <p className='text-sm text-gray-600'>
                      {formatDate(selectedAR.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className='flex justify-end'>
                <Button
                  variant='outline'
                  onClick={() => setDetailDialogOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Customer Return (Credit Note) Form */}
      <InvoiceReturnForm
        open={returnDialogOpen}
        onOpenChange={setReturnDialogOpen}
        type='customer'
        invoice={selectedAR}
        onSuccess={loadARData}
      />
    </div>
  );
};

// ============================================================================
// EXPORT WITH ERROR BOUNDARY
// ============================================================================

export default function AccountsReceivableModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <AccountsReceivableModule />
    </ErrorBoundary>
  );
}
