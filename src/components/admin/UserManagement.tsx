import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus,
  Edit,
  Trash2,
  User,
  Users,
  RefreshCw,
  Search,
  Filter,
  UserCheck,
  UserX,
  Mail,
  Calendar,
  Building,
  Shield,
  Crown,
  ChefHat,
  GraduationCap,
  Truck,
  Calculator,
  Eye,
  MoreVertical,
  Download,
  UserPlus,
  Settings,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  User as UserType,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from '@/services/userService';
import { Koperasi, Dapur, Supplier, Sekolah } from '@/lib/entities';
import { getKoperasis } from '@/services/koperasiService';
import { getDapurs } from '@/services/dapurService';
import { getSuppliers } from '@/services/supplierService';
import { getSekolahs } from '@/services/sekolahService';
import { useModuleLoading } from '@/hooks/useNavigationLoading';
import { ProgressLoading } from '@/components/ui/loading';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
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

// Define proper types for form data and component props
interface UserFormData {
  username: string;
  email: string;
  password: string;
  name: string;
  entityType: string;
  entityId?: string;
  entityName?: string;
  role: string;
}

interface UserFormProps {
  user: UserType | null;
  koperasiList: Koperasi[];
  dapurList: Dapur[];
  supplierList: Supplier[];
  sekolahList: Sekolah[];
  onSubmit: (formData: UserFormData) => void;
  onClose: () => void;
}

const UserManagement = () => {
  const [users, setUsers] = useState<UserType[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserType[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [entityTypeFilter, setEntityTypeFilter] = useState('');
  const [koperasiList, setKoperasiList] = useState<Koperasi[]>([]);
  const [dapurList, setDapurList] = useState<Dapur[]>([]);
  const [supplierList, setSupplierList] = useState<Supplier[]>([]);
  const [sekolahList, setSekolahList] = useState<Sekolah[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading('User Management');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  // Filter users based on search term and filters
  useEffect(() => {
    let result = [...users];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(
        (user) =>
          user.username.toLowerCase().includes(searchLower) ||
          user.email.toLowerCase().includes(searchLower) ||
          user.name?.toLowerCase().includes(searchLower)
      );
    }

    // Apply role filter
    if (roleFilter && roleFilter !== 'all') {
      result = result.filter((user) => user.role === roleFilter);
    }

    // Apply entity type filter
    if (entityTypeFilter && entityTypeFilter !== 'all') {
      result = result.filter((user) => user.entityType === entityTypeFilter);
    }

    setFilteredUsers(result);
  }, [users, searchTerm, roleFilter, entityTypeFilter]);

  const loadData = async () => {
    try {
      setProgress(10);
      await withModuleLoading(async () => {
        setLoading(true);
        setProgress(30);
        setError(null);
        const [usersData, koperasiData, dapurData, supplierData, sekolahData] =
          await Promise.all([
            getUsers(),
            getKoperasis(),
            getDapurs(),
            getSuppliers(),
            getSekolahs(),
          ]);

        setProgress(70);
        setUsers(usersData);
        setKoperasiList(koperasiData);
        setDapurList(dapurData);
        setSupplierList(supplierData);
        setSekolahList(sekolahData);
        setProgress(100);
      }, 'Loading user data...');
    } catch (err) {
      setProgress(0);
      console.error('UserManagement: Error loading data:', err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Failed to load data. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 500);
    }
  };

  const handleCreateUser = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEditUser = (user: UserType) => {
    setEditingUser(user);
    setIsFormOpen(true);
  };

  const handleDeleteUser = async (id: string) => {
    try {
      const success = await deleteUser(id);
      if (success) {
        await loadData();
        toast({
          title: 'Success',
          description: 'User deleted successfully.',
        });
      } else {
        toast({
          title: 'Error',
          description: 'Failed to delete user.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete user.',
        variant: 'destructive',
      });
    }
  };

  const handleSubmitForm = async (formData: UserFormData) => {
    try {
      if (editingUser) {
        const result = await updateUser(editingUser._id!, formData);
        if (result) {
          toast({
            title: 'Success',
            description: 'User updated successfully.',
          });
        } else {
          toast({
            title: 'Error',
            description: 'Failed to update user.',
            variant: 'destructive',
          });
          return;
        }
      } else {
        const result = await createUser(formData);
        if (result) {
          toast({
            title: 'Success',
            description: 'User created successfully.',
          });
        } else {
          toast({
            title: 'Error',
            description: 'Failed to create user.',
            variant: 'destructive',
          });
          return;
        }
      }
      await loadData();
      setIsFormOpen(false);
      setEditingUser(null);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save user.',
        variant: 'destructive',
      });
    }
  };

  const getEntityName = (user: UserType) => {
    if (user.entityType === 'superadmin') return 'System';
    switch (user.entityType) {
      case 'koperasi':
        return (
          koperasiList.find((k) => k._id === user.entityId)?.name ||
          user.entityName ||
          'Unknown'
        );
      case 'dapur':
        return (
          dapurList.find((d) => d._id === user.entityId)?.name ||
          user.entityName ||
          'Unknown'
        );
      case 'supplier':
        return (
          supplierList.find((s) => s._id === user.entityId)?.name ||
          user.entityName ||
          'Unknown'
        );
      case 'sekolah':
        return (
          sekolahList.find((s) => s._id === user.entityId)?.name ||
          user.entityName ||
          'Unknown'
        );
      default:
        return user.entityName || user.entityType || 'Unknown';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'superadmin':
        return <Crown className='w-4 h-4' />;
      case 'admin':
        return <Shield className='w-4 h-4' />;
      case 'manager':
        return <Settings className='w-4 h-4' />;
      case 'chef':
        return <ChefHat className='w-4 h-4' />;
      case 'teacher':
        return <GraduationCap className='w-4 h-4' />;
      case 'ahligizi':
        return <UserCheck className='w-4 h-4' />;
      case 'akunting':
        return <Calculator className='w-4 h-4' />;
      default:
        return <User className='w-4 h-4' />;
    }
  };

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'koperasi':
        return <Building className='w-4 h-4 text-blue-600' />;
      case 'dapur':
        return <ChefHat className='w-4 h-4 text-green-600' />;
      case 'supplier':
        return <Truck className='w-4 h-4 text-purple-600' />;
      case 'sekolah':
        return <GraduationCap className='w-4 h-4 text-orange-600' />;
      default:
        return <Building className='w-4 h-4 text-gray-600' />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-0';
      case 'admin':
        return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0';
      case 'manager':
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white border-0';
      case 'chef':
        return 'bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0';
      case 'teacher':
        return 'bg-gradient-to-r from-indigo-500 to-indigo-600 text-white border-0';
      case 'ahligizi':
        return 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white border-0';
      case 'akunting':
        return 'bg-gradient-to-r from-slate-500 to-slate-600 text-white border-0';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getRoleDisplayName = (role: string) => {
    switch (role) {
      case 'superadmin':
        return 'Super Admin';
      case 'admin':
        return 'Admin';
      case 'manager':
        return 'Manager';
      case 'staff':
        return 'Staff';
      case 'chef':
        return 'Chef';
      case 'teacher':
        return 'Guru';
      case 'ahligizi':
        return 'Ahli Gizi';
      case 'akunting':
        return 'Akunting';
      default:
        return role;
    }
  };

  const getActiveUsersCount = () => {
    return users.filter((user) => user.isActive !== false).length;
  };

  const getUsersByRole = () => {
    const roleCount: Record<string, number> = {};
    users.forEach((user) => {
      roleCount[user.role] = (roleCount[user.role] || 0) + 1;
    });
    return roleCount;
  };

  if (loading) {
    return (
      <div className='min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 p-6'>
        <div className='max-w-7xl mx-auto'>
          <ProgressLoading
            progress={progress}
            message='Loading user management...'
            className='mb-4'
          />
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-emerald-50 p-6'>
      <div className='max-w-7xl mx-auto space-y-8'>
        {/* Header Section */}
        <div className='relative overflow-hidden bg-gradient-to-r from-green-600 via-green-500 to-emerald-500 rounded-2xl p-8 text-white shadow-2xl'>
          <div className='absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32 blur-3xl'></div>
          <div className='absolute bottom-0 left-0 w-48 h-48 bg-emerald-300/20 rounded-full translate-y-24 -translate-x-24 blur-2xl'></div>

          <div className='relative z-10 flex items-center justify-between'>
            <div className='space-y-4'>
              <div className='flex items-center space-x-3'>
                <div className='p-3 bg-white/20 rounded-xl backdrop-blur-sm'>
                  <Users className='w-8 h-8' />
                </div>
                <div>
                  <h1 className='text-4xl font-bold'>User Management</h1>
                  <p className='text-green-100 text-lg'>
                    Manage system users and access permissions
                  </p>
                </div>
              </div>

              <div className='flex items-center space-x-6 text-green-100'>
                <div className='flex items-center space-x-2'>
                  <UserCheck className='w-4 h-4' />
                  <span className='text-sm'>
                    {getActiveUsersCount()} Active Users
                  </span>
                </div>
                <div className='flex items-center space-x-2'>
                  <Calendar className='w-4 h-4' />
                  <span className='text-sm'>
                    {new Date().toLocaleDateString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
              </div>
            </div>

            <div className='hidden lg:flex space-x-3'>
              <Button
                variant='secondary'
                size='lg'
                onClick={loadData}
                disabled={loading}
                className='bg-white/20 backdrop-blur-sm border-white/30 text-white hover:bg-white/30'
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`}
                />
                Refresh
              </Button>

              <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                  <Button
                    size='lg'
                    onClick={handleCreateUser}
                    className='bg-white text-green-600 hover:bg-white/90 font-semibold'
                  >
                    <UserPlus className='w-4 h-4 mr-2' />
                    Add User
                  </Button>
                </DialogTrigger>
                <DialogContent className='max-w-2xl'>
                  <DialogHeader>
                    <DialogTitle className='flex items-center space-x-2'>
                      {editingUser ? (
                        <Edit className='w-5 h-5' />
                      ) : (
                        <UserPlus className='w-5 h-5' />
                      )}
                      <span>{editingUser ? 'Edit' : 'Create'} User</span>
                    </DialogTitle>
                  </DialogHeader>
                  <UserForm
                    user={editingUser}
                    koperasiList={koperasiList}
                    dapurList={dapurList}
                    supplierList={supplierList}
                    sekolahList={sekolahList}
                    onSubmit={handleSubmitForm}
                    onClose={() => setIsFormOpen(false)}
                  />
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className='grid grid-cols-1 md:grid-cols-4 gap-6'>
          <Card className='border-0 shadow-lg hover:shadow-xl transition-all duration-300'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Total Users
                  </p>
                  <p className='text-3xl font-bold text-gray-900'>
                    {users.length}
                  </p>
                </div>
                <div className='p-3 bg-blue-100 rounded-xl'>
                  <Users className='w-6 h-6 text-blue-600' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-lg hover:shadow-xl transition-all duration-300'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Active Users
                  </p>
                  <p className='text-3xl font-bold text-green-600'>
                    {getActiveUsersCount()}
                  </p>
                </div>
                <div className='p-3 bg-green-100 rounded-xl'>
                  <UserCheck className='w-6 h-6 text-green-600' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-lg hover:shadow-xl transition-all duration-300'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Admin Users
                  </p>
                  <p className='text-3xl font-bold text-purple-600'>
                    {(getUsersByRole().admin || 0) +
                      (getUsersByRole().superadmin || 0)}
                  </p>
                </div>
                <div className='p-3 bg-purple-100 rounded-xl'>
                  <Crown className='w-6 h-6 text-purple-600' />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='border-0 shadow-lg hover:shadow-xl transition-all duration-300'>
            <CardContent className='p-6'>
              <div className='flex items-center justify-between'>
                <div>
                  <p className='text-sm font-medium text-gray-600'>
                    Staff Users
                  </p>
                  <p className='text-3xl font-bold text-orange-600'>
                    {getUsersByRole().staff || 0}
                  </p>
                </div>
                <div className='p-3 bg-orange-100 rounded-xl'>
                  <User className='w-6 h-6 text-orange-600' />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters Section */}
        <Card className='border-0 shadow-lg'>
          <CardHeader className='pb-4'>
            <CardTitle className='flex items-center space-x-2'>
              <Filter className='w-5 h-5' />
              <span>Search & Filter Users</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
              <div className='md:col-span-2'>
                <Label className='text-sm font-medium'>Search Users</Label>
                <div className='relative mt-1'>
                  <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400' />
                  <Input
                    placeholder='Search by name, username, or email...'
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className='pl-10'
                  />
                </div>
              </div>

              <div>
                <Label className='text-sm font-medium'>Filter by Role</Label>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className='mt-1'>
                    <SelectValue placeholder='All Roles' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Roles</SelectItem>
                    <SelectItem value='superadmin'>Super Admin</SelectItem>
                    <SelectItem value='admin'>Admin</SelectItem>
                    <SelectItem value='manager'>Manager</SelectItem>
                    <SelectItem value='staff'>Staff</SelectItem>
                    <SelectItem value='chef'>Chef</SelectItem>
                    <SelectItem value='teacher'>Guru</SelectItem>
                    <SelectItem value='ahligizi'>Ahli Gizi</SelectItem>
                    <SelectItem value='akunting'>Akunting</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className='text-sm font-medium'>Filter by Entity</Label>
                <Select
                  value={entityTypeFilter}
                  onValueChange={setEntityTypeFilter}
                >
                  <SelectTrigger className='mt-1'>
                    <SelectValue placeholder='All Entities' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>All Entities</SelectItem>
                    <SelectItem value='koperasi'>Koperasi</SelectItem>
                    <SelectItem value='dapur'>Dapur</SelectItem>
                    <SelectItem value='supplier'>Supplier</SelectItem>
                    <SelectItem value='sekolah'>Sekolah</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card className='border-0 shadow-lg'>
          <CardHeader className='pb-4'>
            <div className='flex items-center justify-between'>
              <CardTitle className='flex items-center space-x-2'>
                <Users className='w-5 h-5' />
                <span>Users ({filteredUsers.length})</span>
              </CardTitle>

              <div className='flex lg:hidden space-x-2'>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={loadData}
                  disabled={loading}
                >
                  <RefreshCw
                    className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                  />
                </Button>
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                  <DialogTrigger asChild>
                    <Button size='sm' onClick={handleCreateUser}>
                      <Plus className='w-4 h-4' />
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error && (
              <div className='mb-4 p-4 bg-red-50 border border-red-200 rounded-lg'>
                <p className='text-red-600 text-sm'>{error}</p>
              </div>
            )}

            {filteredUsers.length === 0 ? (
              <div className='text-center py-12'>
                <Users className='mx-auto h-12 w-12 text-gray-300 mb-4' />
                <h3 className='text-lg font-semibold mb-2 text-gray-900'>
                  {users.length === 0 ? 'No users found' : 'No matching users'}
                </h3>
                <p className='text-gray-500 mb-6'>
                  {users.length === 0
                    ? 'Get started by creating your first user account.'
                    : 'Try adjusting your search or filter criteria.'}
                </p>
                {users.length === 0 && (
                  <Button
                    onClick={handleCreateUser}
                    className='bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                  >
                    <UserPlus className='mr-2 h-4 w-4' />
                    Create First User
                  </Button>
                )}
              </div>
            ) : (
              <div className='overflow-hidden rounded-lg border border-gray-200'>
                <div className='overflow-x-auto'>
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead className='bg-gray-50'>
                      <tr>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          User
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Role
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Entity
                        </th>
                        <th className='px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Created
                        </th>
                        <th className='relative px-6 py-3'>
                          <span className='sr-only'>Actions</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody className='bg-white divide-y divide-gray-200'>
                      {filteredUsers.map((user) => (
                        <tr
                          key={user._id}
                          className='hover:bg-gray-50 transition-colors'
                        >
                          <td className='px-6 py-4 whitespace-nowrap'>
                            <div className='flex items-center space-x-3'>
                              <div className='flex-shrink-0 w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-semibold'>
                                {user.name?.charAt(0).toUpperCase() ||
                                  user.username.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className='text-sm font-medium text-gray-900'>
                                  {user.name || user.username}
                                </div>
                                <div className='flex items-center space-x-1 text-sm text-gray-500'>
                                  <Mail className='w-3 h-3' />
                                  <span>{user.email}</span>
                                </div>
                                <div className='text-xs text-gray-400'>
                                  @{user.username}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className='px-6 py-4 whitespace-nowrap'>
                            <Badge className={getRoleBadgeColor(user.role)}>
                              <span className='flex items-center space-x-1'>
                                {getRoleIcon(user.role)}
                                <span>{getRoleDisplayName(user.role)}</span>
                              </span>
                            </Badge>
                          </td>
                          <td className='px-6 py-4 whitespace-nowrap'>
                            <div className='flex items-center space-x-2'>
                              {getEntityIcon(user.entityType)}
                              <div>
                                <div className='text-sm font-medium text-gray-900 capitalize'>
                                  {user.entityType}
                                </div>
                                <div className='text-sm text-gray-500'>
                                  {getEntityName(user)}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className='px-6 py-4 whitespace-nowrap'>
                            <div className='flex items-center space-x-1 text-sm text-gray-500'>
                              <Calendar className='w-3 h-3' />
                              <span>
                                {user.createdAt
                                  ? new Date(user.createdAt).toLocaleDateString(
                                      'id-ID'
                                    )
                                  : 'N/A'}
                              </span>
                            </div>
                          </td>
                          <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant='ghost' size='sm'>
                                  <MoreVertical className='w-4 h-4' />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align='end' className='w-48'>
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  onClick={() => handleEditUser(user)}
                                >
                                  <Edit className='mr-2 h-4 w-4' />
                                  Edit User
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Eye className='mr-2 h-4 w-4' />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <DropdownMenuItem
                                      className='text-red-600 focus:text-red-600'
                                      onSelect={(e) => e.preventDefault()}
                                    >
                                      <Trash2 className='mr-2 h-4 w-4' />
                                      Delete User
                                    </DropdownMenuItem>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>
                                        Are you sure?
                                      </AlertDialogTitle>
                                      <AlertDialogDescription>
                                        This action cannot be undone. This will
                                        permanently delete the user
                                        <strong>
                                          {' '}
                                          {user.name || user.username}
                                        </strong>{' '}
                                        and remove their access to the system.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>
                                        Cancel
                                      </AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() =>
                                          handleDeleteUser(user._id!)
                                        }
                                        className='bg-red-600 hover:bg-red-700'
                                      >
                                        Delete User
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

const UserForm = ({
  user,
  koperasiList,
  dapurList,
  supplierList,
  sekolahList,
  onSubmit,
  onClose,
}: UserFormProps) => {
  const [formData, setFormData] = useState<UserFormData>({
    username: user?.username || '',
    email: user?.email || '',
    password: '', // Always empty for security
    name: user?.name || '',
    entityType: user?.entityType || '',
    entityId: user?.entityId || '',
    role: user?.role || '',
  });

  const [availableEntities, setAvailableEntities] = useState<
    (Koperasi | Dapur | Supplier | Sekolah)[]
  >([]);

  // Define roles based on entity type
  const filteredRoleOptions = () => {
    switch (formData.entityType) {
      case 'koperasi':
        return [
          { value: 'operasional', label: 'Operasional' },
          { value: 'akunting', label: 'Akunting' },
        ];
      case 'dapur':
        return [
          { value: 'ahligizi', label: 'Ahli Gizi' },
          { value: 'akunting', label: 'Akunting' },
        ];
      case 'supplier':
        return [
          { value: 'admin', label: 'Admin Supplier' },
          { value: 'manager', label: 'Manager' },
          { value: 'staff', label: 'Staff' },
        ];
      case 'sekolah':
        return [
          { value: 'admin', label: 'Admin Sekolah' },
          { value: 'teacher', label: 'Guru' },
          { value: 'staff', label: 'Staff' },
        ];
      default:
        return [
          { value: 'superadmin', label: 'Super Admin' },
          { value: 'admin', label: 'Admin' },
          { value: 'manager', label: 'Manager' },
          { value: 'staff', label: 'Staff' },
          { value: 'chef', label: 'Chef' },
          { value: 'teacher', label: 'Guru' },
          { value: 'ahligizi', label: 'Ahli Gizi' },
          { value: 'akunting', label: 'Akunting' },
        ];
    }
  };

  useEffect(() => {
    // Update available entities based on selected entity type
    switch (formData.entityType) {
      case 'koperasi':
        setAvailableEntities(koperasiList);
        break;
      case 'dapur':
        setAvailableEntities(dapurList);
        break;
      case 'supplier':
        setAvailableEntities(supplierList);
        break;
      case 'sekolah':
        setAvailableEntities(sekolahList);
        break;
      default:
        setAvailableEntities([]);
    }
  }, [formData.entityType, koperasiList, dapurList, supplierList, sekolahList]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!user && !formData.password) {
      alert('Password is required for new users');
      return;
    }

    if (!formData.username) {
      alert('Username is required');
      return;
    }

    // Find entity name based on selected entity
    const selectedEntity = availableEntities.find(
      (e) => e._id === formData.entityId
    );

    // Validate entity is selected for non-superadmin users
    if (formData.entityType !== 'superadmin' && !selectedEntity) {
      alert('Please select an associated entity');
      return;
    }

    // Validate role is selected
    if (!formData.role) {
      alert('Please select a role');
      return;
    }

    const submitData = {
      ...formData,
      entityName: selectedEntity?.name || 'System', // Add entityName from selected entity
    };

    // Remove password if it's empty (for updates)
    if (!submitData.password && user) {
      delete submitData.password;
    }

    onSubmit(submitData);
  };

  return (
    <div className='max-h-[80vh] overflow-y-auto'>
      <form onSubmit={handleSubmit} className='space-y-6 p-1'>
        {/* Basic Information */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold border-b pb-2'>
            Basic Information
          </h3>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label className='text-sm font-medium'>Username *</Label>
              <Input
                value={formData.username}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, username: e.target.value }))
                }
                placeholder='Enter username'
                className='mt-1'
                required
              />
            </div>
            <div>
              <Label className='text-sm font-medium'>Full Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder='Enter full name'
                className='mt-1'
                required
              />
            </div>
          </div>

          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <div>
              <Label className='text-sm font-medium'>Email *</Label>
              <Input
                type='email'
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder='Enter email address'
                className='mt-1'
                required
              />
            </div>
            <div>
              <Label className='text-sm font-medium'>
                Password {!user && '*'}
              </Label>
              <Input
                type='password'
                value={formData.password}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, password: e.target.value }))
                }
                placeholder={
                  user ? 'Leave empty to keep current' : 'Enter password'
                }
                className='mt-1'
                required={!user}
              />
            </div>
          </div>
        </div>

        {/* Entity & Role Information */}
        <div className='space-y-4'>
          <h3 className='text-lg font-semibold border-b pb-2'>
            Entity & Role Assignment
          </h3>

          <div>
            <Label className='text-sm font-medium'>Entity Type *</Label>
            <Select
              value={formData.entityType}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  entityType: value,
                  entityId: '',
                  role: '',
                }))
              }
            >
              <SelectTrigger className='mt-1'>
                <SelectValue placeholder='Select entity type' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='koperasi'>
                  <div className='flex items-center space-x-2'>
                    <Building className='w-4 h-4 text-blue-600' />
                    <span>Koperasi</span>
                  </div>
                </SelectItem>
                <SelectItem value='dapur'>
                  <div className='flex items-center space-x-2'>
                    <ChefHat className='w-4 h-4 text-green-600' />
                    <span>Dapur</span>
                  </div>
                </SelectItem>
                <SelectItem value='supplier'>
                  <div className='flex items-center space-x-2'>
                    <Truck className='w-4 h-4 text-purple-600' />
                    <span>Supplier</span>
                  </div>
                </SelectItem>
                <SelectItem value='sekolah'>
                  <div className='flex items-center space-x-2'>
                    <GraduationCap className='w-4 h-4 text-orange-600' />
                    <span>Sekolah</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.entityType && (
            <div>
              <Label className='text-sm font-medium'>Select Entity *</Label>
              <Select
                value={formData.entityId}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, entityId: value }))
                }
              >
                <SelectTrigger className='mt-1'>
                  <SelectValue placeholder='Select specific entity' />
                </SelectTrigger>
                <SelectContent>
                  {(() => {
                    switch (formData.entityType) {
                      case 'koperasi':
                        return koperasiList.map((entity) => (
                          <SelectItem key={entity._id} value={entity._id}>
                            {entity.name} ({entity.code})
                          </SelectItem>
                        ));
                      case 'dapur':
                        return dapurList.map((entity) => (
                          <SelectItem key={entity._id} value={entity._id}>
                            {entity.name} ({entity.code})
                          </SelectItem>
                        ));
                      case 'supplier':
                        return supplierList.map((entity) => (
                          <SelectItem key={entity._id} value={entity._id}>
                            {entity.name} ({entity.code})
                          </SelectItem>
                        ));
                      case 'sekolah':
                        return sekolahList.map((entity) => (
                          <SelectItem key={entity._id} value={entity._id}>
                            {entity.name} ({entity.code})
                          </SelectItem>
                        ));
                      default:
                        return [];
                    }
                  })()}
                </SelectContent>
              </Select>
            </div>
          )}

          <div>
            <Label className='text-sm font-medium'>Role *</Label>
            <Select
              value={formData.role}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, role: value }))
              }
            >
              <SelectTrigger className='mt-1'>
                <SelectValue placeholder='Select role' />
              </SelectTrigger>
              <SelectContent>
                {filteredRoleOptions().map((role) => (
                  <SelectItem key={role.value} value={role.value}>
                    <div className='flex items-center space-x-2'>
                      {role.value === 'superadmin' && (
                        <Crown className='w-4 h-4' />
                      )}
                      {role.value === 'admin' && <Shield className='w-4 h-4' />}
                      {role.value === 'manager' && (
                        <Settings className='w-4 h-4' />
                      )}
                      {role.value === 'chef' && <ChefHat className='w-4 h-4' />}
                      {role.value === 'teacher' && (
                        <GraduationCap className='w-4 h-4' />
                      )}
                      {role.value === 'ahligizi' && (
                        <UserCheck className='w-4 h-4' />
                      )}
                      {role.value === 'akunting' && (
                        <Calculator className='w-4 h-4' />
                      )}
                      {![
                        'superadmin',
                        'admin',
                        'manager',
                        'chef',
                        'teacher',
                        'ahligizi',
                        'akunting',
                      ].includes(role.value) && <User className='w-4 h-4' />}
                      <span>{role.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Form Actions */}
        <div className='flex space-x-3 pt-4 border-t'>
          <Button
            type='submit'
            className='flex-1 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
          >
            {user ? (
              <>
                <Edit className='mr-2 h-4 w-4' />
                Update User
              </>
            ) : (
              <>
                <UserPlus className='mr-2 h-4 w-4' />
                Create User
              </>
            )}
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
    </div>
  );
};

export default UserManagement;
