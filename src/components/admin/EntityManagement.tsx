import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import {
  Plus,
  Edit,
  Trash2,
  Building,
  ChefHat,
  School,
  Users,
  Truck,
  Search,
  RefreshCw,
  MoreVertical,
  Eye,
  Filter,
  Grid3X3,
  List,
  MapPin,
  Phone,
  Mail,
  UserCheck,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Koperasi, Dapur, Supplier, Sekolah } from '@/lib/entities';
import {
  getKoperasis,
  createKoperasi,
  updateKoperasi,
  deleteKoperasi,
} from '@/services/koperasiService';
import {
  getDapurs,
  createDapur,
  updateDapur,
  deleteDapur,
} from '@/services/dapurService';
import {
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '@/services/supplierService';
import {
  getSekolahs,
  createSekolah,
  updateSekolah,
  deleteSekolah,
} from '@/services/sekolahService';
import { useModuleLoading } from '@/hooks/useNavigationLoading';

const EntityManagement = () => {
  const [koperasiList, setKoperasiList] = useState<Koperasi[]>([]);
  const [dapurList, setDapurList] = useState<Dapur[]>([]);
  const [supplierList, setSupplierList] = useState<Supplier[]>([]);
  const [sekolahList, setSekolahList] = useState<Sekolah[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('koperasi');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading('Entity Management');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    try {
      setLoading(true);
      await withModuleLoading(async () => {
        const [koperasiData, dapurData, supplierData, sekolahData] =
          await Promise.all([
            getKoperasis(),
            getDapurs(),
            getSuppliers(),
            getSekolahs(),
          ]);
        setKoperasiList(koperasiData);
        setDapurList(dapurData);
        setSupplierList(supplierData as Supplier[]);
        setSekolahList(sekolahData);
      }, 'Loading entity data...');
    } catch (err) {
      toast({
        title: 'Error',
        description: 'Failed to load entity data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateItem = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleEditItem = (item: any) => {
    if (activeTab === 'koperasi') {
      const latest = koperasiList.find((k) => k._id === item._id) || item;
      setEditingItem({
        ...latest,
        bankAccount: latest.bankAccount || '',
        accountName: latest.accountName || '',
        bankName: latest.bankName || '',
      });
    } else {
      setEditingItem(item);
    }
    setIsFormOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    try {
      if (activeTab === 'koperasi') await deleteKoperasi(id);
      else if (activeTab === 'dapur') await deleteDapur(id);
      else if (activeTab === 'supplier') await deleteSupplier(id);
      else if (activeTab === 'sekolah') await deleteSekolah(id);

      loadData();
      toast({
        title: 'Success',
        description: 'Entity deleted successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete entity.',
        variant: 'destructive',
      });
    }
  };

  const handleSubmitForm = async (formData: any) => {
    try {
      if (activeTab === 'koperasi') {
        if (editingItem) {
          await updateKoperasi(editingItem._id, formData);
        } else {
          await createKoperasi(formData);
        }
      } else if (activeTab === 'dapur') {
        if (editingItem) {
          await updateDapur(editingItem._id, formData);
        } else {
          await createDapur(formData);
        }
      } else if (activeTab === 'supplier') {
        if (editingItem) {
          await updateSupplier(editingItem._id, formData);
        } else {
          await createSupplier(formData);
        }
      } else if (activeTab === 'sekolah') {
        if (editingItem) {
          await updateSekolah(editingItem._id, formData);
        } else {
          await createSekolah(formData);
        }
      }

      loadData();
      setIsFormOpen(false);
      setEditingItem(null);
      toast({
        title: 'Success',
        description: `Entity ${editingItem ? 'updated' : 'created'} successfully.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: `Failed to ${editingItem ? 'update' : 'create'} entity.`,
        variant: 'destructive',
      });
    }
  };

  const getParentName = (item: Dapur | Sekolah, type: string) => {
    if (type === 'dapur') {
      const dapur = item as Dapur;
      return (
        koperasiList.find((k) => k._id === dapur.koperasiId)?.name || 'Unknown'
      );
    } else if (type === 'sekolah') {
      const sekolah = item as Sekolah;
      return (
        dapurList.find((d) => d._id === sekolah.dapurId)?.name || 'Unknown'
      );
    }
    return 'N/A';
  };

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'koperasi':
        return Building;
      case 'dapur':
        return ChefHat;
      case 'supplier':
        return Truck;
      case 'sekolah':
        return School;
      default:
        return Building;
    }
  };

  const getEntityColor = (type: string) => {
    switch (type) {
      case 'koperasi':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'dapur':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'supplier':
        return 'bg-purple-50 border-purple-200 text-purple-800';
      case 'sekolah':
        return 'bg-orange-50 border-orange-200 text-orange-800';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-800';
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'koperasi':
        return koperasiList;
      case 'dapur':
        return dapurList;
      case 'supplier':
        return supplierList.filter((s) => s.isActive !== false);
      case 'sekolah':
        return sekolahList;
      default:
        return [];
    }
  };

  const filteredData = getCurrentData().filter((item) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      item.name?.toLowerCase().includes(searchLower) ||
      item.code?.toLowerCase().includes(searchLower) ||
      item.address?.toLowerCase().includes(searchLower)
    );
  });

  const renderEntityCard = (entity: any) => {
    const Icon = getEntityIcon(activeTab);

    return (
      <Card
        key={entity._id}
        className='group hover:shadow-lg transition-all duration-200 hover:scale-105'
      >
        <CardHeader className='pb-3'>
          <div className='flex items-start justify-between'>
            <div className='flex items-center gap-3'>
              <div className={`p-2 rounded-lg ${getEntityColor(activeTab)}`}>
                <Icon className='h-5 w-5' />
              </div>
              <div>
                <CardTitle className='text-lg'>{entity.name}</CardTitle>
                <Badge variant='outline' className='mt-1'>
                  {entity.code}
                </Badge>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='opacity-0 group-hover:opacity-100 transition-opacity'
                >
                  <MoreVertical className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => handleEditItem(entity)}>
                  <Edit className='mr-2 h-4 w-4' />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleDeleteItem(entity._id!)}
                  className='text-red-600'
                >
                  <Trash2 className='mr-2 h-4 w-4' />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        <CardContent className='pt-0'>
          <div className='space-y-3'>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <MapPin className='h-4 w-4' />
              <span className='truncate'>{entity.address}</span>
            </div>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Phone className='h-4 w-4' />
              <span>{entity.phone}</span>
            </div>
            <div className='flex items-center gap-2 text-sm text-muted-foreground'>
              <Mail className='h-4 w-4' />
              <span className='truncate'>{entity.email}</span>
            </div>

            {/* Entity-specific info */}
            {activeTab === 'koperasi' && entity.director && (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <UserCheck className='h-4 w-4' />
                <span>Director: {entity.director}</span>
              </div>
            )}
            {activeTab === 'dapur' && (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Building className='h-4 w-4' />
                <span>Koperasi: {getParentName(entity, 'dapur')}</span>
              </div>
            )}
            {activeTab === 'supplier' && entity.contactPerson && (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Users className='h-4 w-4' />
                <span>Contact: {entity.contactPerson}</span>
              </div>
            )}
            {activeTab === 'sekolah' && (
              <div className='space-y-1'>
                <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                  <ChefHat className='h-4 w-4' />
                  <span>Dapur: {getParentName(entity, 'sekolah')}</span>
                </div>
                {entity.principalName && (
                  <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <UserCheck className='h-4 w-4' />
                    <span>Principal: {entity.principalName}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderTableView = () => (
    <Card>
      <CardContent className='p-0'>
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='bg-muted/50'>
              <tr>
                <th className='text-left p-4 font-medium'>Entity</th>
                <th className='text-left p-4 font-medium'>Contact</th>
                <th className='text-left p-4 font-medium'>Address</th>
                {activeTab !== 'koperasi' && (
                  <th className='text-left p-4 font-medium'>Parent</th>
                )}
                <th className='text-left p-4 font-medium'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 5 }).map((_, i) => (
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
                        <div className='h-4 w-32 bg-gray-200 rounded animate-pulse mb-1' />
                        <div className='h-3 w-24 bg-gray-200 rounded animate-pulse' />
                      </td>
                      <td className='p-4'>
                        <div className='h-4 w-40 bg-gray-200 rounded animate-pulse' />
                      </td>
                      {activeTab !== 'koperasi' && (
                        <td className='p-4'>
                          <div className='h-4 w-20 bg-gray-200 rounded animate-pulse' />
                        </td>
                      )}
                      <td className='p-4'>
                        <div className='flex gap-2'>
                          <div className='h-8 w-16 bg-gray-200 rounded animate-pulse' />
                          <div className='h-8 w-16 bg-gray-200 rounded animate-pulse' />
                        </div>
                      </td>
                    </tr>
                  ))
                : filteredData.map((entity) => {
                    const Icon = getEntityIcon(activeTab);
                    return (
                      <tr
                        key={entity._id}
                        className='border-b hover:bg-muted/30 transition-colors'
                      >
                        <td className='p-4'>
                          <div className='flex items-center gap-3'>
                            <div
                              className={`p-2 rounded-lg ${getEntityColor(activeTab)}`}
                            >
                              <Icon className='h-4 w-4' />
                            </div>
                            <div>
                              <div className='font-medium'>{entity.name}</div>
                              <Badge variant='outline' className='text-xs'>
                                {entity.code}
                              </Badge>
                            </div>
                          </div>
                        </td>
                        <td className='p-4'>
                          <div className='text-sm'>
                            <div>{entity.phone}</div>
                            <div className='text-muted-foreground'>
                              {entity.email}
                            </div>
                          </div>
                        </td>
                        <td className='p-4'>
                          <div className='text-sm text-muted-foreground max-w-xs truncate'>
                            {entity.address}
                          </div>
                        </td>
                        {activeTab !== 'koperasi' && (
                          <td className='p-4'>
                            <div className='text-sm text-muted-foreground'>
                              {activeTab === 'dapur' || activeTab === 'sekolah'
                                ? getParentName(
                                    entity as Dapur | Sekolah,
                                    activeTab
                                  )
                                : 'N/A'}
                            </div>
                          </td>
                        )}
                        <td className='p-4'>
                          <div className='flex gap-2'>
                            <Button
                              variant='outline'
                              size='sm'
                              onClick={() => handleEditItem(entity)}
                            >
                              <Edit className='h-3 w-3 mr-1' />
                              Edit
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant='destructive' size='sm'>
                                  <Trash2 className='h-3 w-3 mr-1' />
                                  Delete
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete Entity
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete "
                                    {entity.name}"? This action cannot be
                                    undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() =>
                                      handleDeleteItem(entity._id!)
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
                    );
                  })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className='space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-3xl font-bold tracking-tight'>
            Entity Management
          </h1>
          <p className='text-muted-foreground'>
            Manage organizational entities: Koperasi, Dapur, Suppliers, and
            Schools
          </p>
        </div>
        <Button onClick={loadData} variant='outline' size='sm'>
          <RefreshCw className='mr-2 h-4 w-4' />
          Refresh
        </Button>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className='space-y-6'
      >
        <div className='flex items-center justify-between'>
          <TabsList className='grid w-full max-w-md grid-cols-4'>
            <TabsTrigger value='koperasi' className='flex items-center gap-2'>
              <Building className='h-4 w-4' />
              Koperasi
            </TabsTrigger>
            <TabsTrigger value='dapur' className='flex items-center gap-2'>
              <ChefHat className='h-4 w-4' />
              Dapur
            </TabsTrigger>
            <TabsTrigger value='supplier' className='flex items-center gap-2'>
              <Truck className='h-4 w-4' />
              Suppliers
            </TabsTrigger>
            <TabsTrigger value='sekolah' className='flex items-center gap-2'>
              <School className='h-4 w-4' />
              Schools
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Controls */}
        <div className='flex items-center justify-between gap-4'>
          <div className='flex items-center gap-4 flex-1'>
            <div className='relative max-w-sm'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4' />
              <Input
                placeholder={`Search ${activeTab}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='pl-10'
              />
            </div>
            <div className='flex items-center gap-2'>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size='sm'
                onClick={() => setViewMode('grid')}
              >
                <Grid3X3 className='h-4 w-4' />
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size='sm'
                onClick={() => setViewMode('table')}
              >
                <List className='h-4 w-4' />
              </Button>
            </div>
          </div>

          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleCreateItem}>
                <Plus className='mr-2 h-4 w-4' />
                Add {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </Button>
            </DialogTrigger>
            <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? 'Edit' : 'Create'}{' '}
                  {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                </DialogTitle>
              </DialogHeader>
              {activeTab === 'koperasi' && (
                <KoperasiForm
                  item={editingItem}
                  koperasiList={koperasiList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              )}
              {activeTab === 'dapur' && (
                <DapurForm
                  item={editingItem}
                  koperasiList={koperasiList}
                  dapurList={dapurList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              )}
              {activeTab === 'supplier' && (
                <SupplierForm
                  item={editingItem}
                  supplierList={supplierList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              )}
              {activeTab === 'sekolah' && (
                <SekolahForm
                  item={editingItem}
                  dapurList={dapurList}
                  sekolahList={sekolahList}
                  onSubmit={handleSubmitForm}
                  onClose={() => setIsFormOpen(false)}
                />
              )}
            </DialogContent>
          </Dialog>
        </div>

        {/* Content */}
        <TabsContent value={activeTab} className='space-y-6'>
          {viewMode === 'grid' ? (
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <Card key={i} className='animate-pulse'>
                    <CardHeader>
                      <div className='flex items-center gap-3'>
                        <div className='h-10 w-10 bg-gray-200 rounded-lg' />
                        <div>
                          <div className='h-5 w-32 bg-gray-200 rounded mb-2' />
                          <div className='h-4 w-16 bg-gray-200 rounded' />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className='space-y-3'>
                        <div className='h-4 w-full bg-gray-200 rounded' />
                        <div className='h-4 w-3/4 bg-gray-200 rounded' />
                        <div className='h-4 w-1/2 bg-gray-200 rounded' />
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredData.length > 0 ? (
                filteredData.map(renderEntityCard)
              ) : (
                <div className='col-span-full text-center py-12'>
                  <div className='text-muted-foreground'>
                    {searchTerm
                      ? `No ${activeTab} found matching "${searchTerm}"`
                      : `No ${activeTab} found`}
                  </div>
                </div>
              )}
            </div>
          ) : (
            renderTableView()
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Form Components (keeping the original form components with cleaned imports)
const KoperasiForm = ({ item, koperasiList = [], onSubmit, onClose }: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || '',
    name: item?.name || '',
    address: item?.address || '',
    phone: item?.phone || '',
    email: item?.email || '',
    director: item?.director || '',
    description: item?.description || '',
    bankAccount: item?.bankAccount || '',
    accountName: item?.accountName || '',
    bankName: item?.bankName || '',
  });

  React.useEffect(() => {
    setFormData({
      code: item?.code || '',
      name: item?.name || '',
      address: item?.address || '',
      phone: item?.phone || '',
      email: item?.email || '',
      director: item?.director || '',
      description: item?.description || '',
      bankAccount: item?.bankAccount || '',
      accountName: item?.accountName || '',
      bankName: item?.bankName || '',
    });
  }, [item]);

  const generateKoperasiCode = () => {
    const lastCode = koperasiList
      .map((k: any) => k.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace('KPR', ''), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `KPR${String(nextNum).padStart(3, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-6'>
      <div>
        <h3 className='text-lg font-semibold mb-4'>Informasi Koperasi</h3>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <Label>Code *</Label>
            <div className='flex gap-2'>
              <Input
                value={formData.code}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, code: e.target.value }))
                }
                required
              />
              <Button
                type='button'
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    code: generateKoperasiCode(),
                  }))
                }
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
          <div className='md:col-span-2'>
            <Label>Address *</Label>
            <Input
              value={formData.address}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, address: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <Label>Phone *</Label>
            <Input
              value={formData.phone}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, phone: e.target.value }))
              }
              required
            />
          </div>
          <div>
            <Label>Email *</Label>
            <Input
              type='email'
              value={formData.email}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, email: e.target.value }))
              }
              required
            />
          </div>
          <div className='md:col-span-2'>
            <Label>Director *</Label>
            <Input
              value={formData.director}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, director: e.target.value }))
              }
              required
            />
          </div>
          <div className='md:col-span-2'>
            <Label>Description</Label>
            <Input
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
            />
          </div>
        </div>
      </div>
      <div>
        <h3 className='text-lg font-semibold mb-4'>Info Rekening</h3>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
          <div>
            <Label>Bank Account</Label>
            <Input
              value={formData.bankAccount}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  bankAccount: e.target.value,
                }))
              }
            />
          </div>
          <div>
            <Label>Account Name</Label>
            <Input
              value={formData.accountName}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  accountName: e.target.value,
                }))
              }
            />
          </div>
          <div className='md:col-span-2'>
            <Label>Bank Name</Label>
            <Input
              value={formData.bankName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, bankName: e.target.value }))
              }
            />
          </div>
        </div>
      </div>
      <div className='flex space-x-2 pt-2'>
        <Button type='submit' className='flex-1'>
          {item ? 'Update' : 'Create'} Koperasi
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onClose}
          className='flex-1'
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const DapurForm = ({
  item,
  koperasiList,
  dapurList = [],
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || '',
    name: item?.name || '',
    address: item?.address || '',
    phone: item?.phone || '',
    email: item?.email || '',
    koperasiId: item?.koperasiId || '',
    capacity: item?.capacity || 1000,
    operationalHours: item?.operationalHours || '06:00-18:00',
  });

  const generateDapurCode = () => {
    const lastCode = dapurList
      .map((d: any) => d.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace('DPR', ''), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `DPR${String(nextNum).padStart(3, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Code *</Label>
          <div className='flex gap-2'>
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type='button'
              onClick={() =>
                setFormData((prev) => ({ ...prev, code: generateDapurCode() }))
              }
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
        <Label>Koperasi *</Label>
        <Select
          value={formData.koperasiId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, koperasiId: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder='Select Koperasi' />
          </SelectTrigger>
          <SelectContent>
            {koperasiList.map((koperasi: any) => (
              <SelectItem key={koperasi._id} value={koperasi._id}>
                {koperasi.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type='email'
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Capacity (meals/day) *</Label>
          <Input
            type='number'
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
        <div>
          <Label>Operational Hours</Label>
          <Input
            value={formData.operationalHours}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                operationalHours: e.target.value,
              }))
            }
            placeholder='e.g., 06:00-18:00'
          />
        </div>
      </div>

      <div className='flex space-x-2'>
        <Button type='submit' className='flex-1'>
          {item ? 'Update' : 'Create'} Dapur
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onClose}
          className='flex-1'
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const SupplierForm = ({ item, supplierList = [], onSubmit, onClose }: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || '',
    name: item?.name || '',
    address: item?.address || '',
    phone: item?.phone || '',
    email: item?.email || '',
    contactPerson: item?.contactPerson || '',
    paymentTerms: item?.paymentTerms || 'NET 30',
    isVerified: item?.isVerified || false,
  });

  const generateSupplierCode = () => {
    const lastCode = supplierList
      .map((s: any) => s.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace('SUP', ''), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `SUP${String(nextNum).padStart(3, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Code *</Label>
          <div className='flex gap-2'>
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type='button'
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  code: generateSupplierCode(),
                }))
              }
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

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type='email'
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Contact Person *</Label>
          <Input
            value={formData.contactPerson}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                contactPerson: e.target.value,
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Payment Terms</Label>
          <Input
            value={formData.paymentTerms}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, paymentTerms: e.target.value }))
            }
          />
        </div>
      </div>

      <div className='flex space-x-2'>
        <Button type='submit' className='flex-1'>
          {item ? 'Update' : 'Create'} Supplier
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onClose}
          className='flex-1'
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

const SekolahForm = ({
  item,
  dapurList,
  sekolahList = [],
  onSubmit,
  onClose,
}: any) => {
  const [formData, setFormData] = useState({
    code: item?.code || '',
    name: item?.name || '',
    address: item?.address || '',
    phone: item?.phone || '',
    email: item?.email || '',
    principalName: item?.principalName || '',
    studentCount: item?.studentCount || 100,
    dapurId: item?.dapurId || '',
    deliverySchedule: item?.deliverySchedule || [
      { day: 'Monday', time: '10:00' },
    ],
  });

  const generateSekolahCode = () => {
    const lastCode = sekolahList
      .map((s: any) => s.code)
      .filter(Boolean)
      .map((code: string) => parseInt(code.replace('SKL', ''), 10))
      .filter((num: number) => !isNaN(num));
    const nextNum = (lastCode.length ? Math.max(...lastCode) : 0) + 1;
    return `SKL${String(nextNum).padStart(3, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className='space-y-4'>
      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Code *</Label>
          <div className='flex gap-2'>
            <Input
              value={formData.code}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, code: e.target.value }))
              }
              required
            />
            <Button
              type='button'
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  code: generateSekolahCode(),
                }))
              }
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
        <Label>Dapur *</Label>
        <Select
          value={formData.dapurId}
          onValueChange={(value) =>
            setFormData((prev) => ({ ...prev, dapurId: value }))
          }
        >
          <SelectTrigger>
            <SelectValue placeholder='Select Dapur' />
          </SelectTrigger>
          <SelectContent>
            {dapurList.map((dapur: any) => (
              <SelectItem key={dapur._id} value={dapur._id}>
                {dapur.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Phone *</Label>
          <Input
            value={formData.phone}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, phone: e.target.value }))
            }
            required
          />
        </div>
        <div>
          <Label>Email *</Label>
          <Input
            type='email'
            value={formData.email}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, email: e.target.value }))
            }
            required
          />
        </div>
      </div>

      <div className='grid grid-cols-2 gap-4'>
        <div>
          <Label>Principal Name *</Label>
          <Input
            value={formData.principalName}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                principalName: e.target.value,
              }))
            }
            required
          />
        </div>
        <div>
          <Label>Student Count *</Label>
          <Input
            type='number'
            value={formData.studentCount}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                studentCount: parseInt(e.target.value),
              }))
            }
            required
          />
        </div>
      </div>

      <div className='flex space-x-2'>
        <Button type='submit' className='flex-1'>
          {item ? 'Update' : 'Create'} Sekolah
        </Button>
        <Button
          type='button'
          variant='outline'
          onClick={onClose}
          className='flex-1'
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default EntityManagement;
