import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Users,
  Building2,
  Package,
  ShoppingCart,
  Factory,
  TrendingUp,
  Zap,
  Settings,
  BarChart3,
  Activity,
  Crown,
  ChefHat,
  GraduationCap,
  Truck,
  ArrowUpRight,
  Eye,
  Calendar,
  Bell,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { getSuperAdminStats } from '@/services/api';

interface SuperAdminStats {
  totalUsers: number;
  activeUsers: number;
  totalEntities: number;
  activeEntities: number;
  totalProducts: number;
  totalOrders: number;
  entityBreakdown: {
    koperasi: number;
    dapur: number;
    supplier: number;
    sekolah: number;
  };
}

const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<SuperAdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalEntities: 0,
    activeEntities: 0,
    totalProducts: 0,
    totalOrders: 0,
    entityBreakdown: {
      koperasi: 0,
      dapur: 0,
      supplier: 0,
      sekolah: 0,
    },
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const response = await getSuperAdminStats();
      console.log('superadmin dashboard response: ', response);
      if (response) {
        setStats(response as any);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to load dashboard data',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error loading superadmin dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (route: string) => {
    navigate(route);
  };

  // Calculate percentage of active users
  const activeUsersPercentage =
    stats.totalUsers > 0
      ? Math.round((stats.activeUsers / stats.totalUsers) * 100)
      : 0;

  // Calculate percentage of active entities
  const activeEntitiesPercentage =
    stats.totalEntities > 0
      ? Math.round((stats.activeEntities / stats.totalEntities) * 100)
      : 0;

  if (loading) {
    return (
      <div className='flex items-center justify-center min-h-[600px]'>
        <div className='text-center space-y-4'>
          <div className='relative'>
            <div className='w-16 h-16 border-4 border-green-200 rounded-full animate-spin border-t-green-500 mx-auto'></div>
            <Crown className='w-6 h-6 text-green-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2' />
          </div>
          <div className='space-y-2'>
            <h3 className='text-lg font-semibold text-gray-900'>
              Loading Dashboard
            </h3>
            <p className='text-sm text-gray-500'>
              Preparing your admin overview...
            </p>
          </div>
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
                  <Crown className='w-8 h-8' />
                </div>
                <div>
                  <h1 className='text-4xl font-bold'>Super Admin Dashboard</h1>
                  <p className='text-green-100 text-lg'>
                    Welcome back, {user?.name}
                  </p>
                </div>
              </div>

              <div className='flex items-center space-x-6 text-green-100'>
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
                <div className='flex items-center space-x-2'>
                  <Activity className='w-4 h-4' />
                  <span className='text-sm'>System Status: Active</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
          {/* Users Card */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500/10 to-blue-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-2 bg-blue-100 rounded-lg'>
                  <Users className='w-6 h-6 text-blue-600' />
                </div>
                <Badge variant='secondary' className='bg-blue-50 text-blue-700'>
                  {activeUsersPercentage}% Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>Total Users</p>
                <p className='text-3xl font-bold text-gray-900'>
                  {stats.totalUsers.toLocaleString()}
                </p>
              </div>
              <div className='flex items-center space-x-2 text-sm text-gray-500'>
                <span>{stats.activeUsers} active</span>
                <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse'></div>
              </div>
            </CardContent>
          </Card>

          {/* Entities Card */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-2 bg-green-100 rounded-lg'>
                  <Building2 className='w-6 h-6 text-green-600' />
                </div>
                <Badge
                  variant='secondary'
                  className='bg-green-50 text-green-700'
                >
                  {activeEntitiesPercentage}% Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>
                  Total Entities
                </p>
                <p className='text-3xl font-bold text-gray-900'>
                  {stats.totalEntities.toLocaleString()}
                </p>
              </div>
              <div className='flex items-center space-x-2 text-sm text-gray-500'>
                <span>{stats.activeEntities} active</span>
                <div className='w-2 h-2 bg-green-400 rounded-full animate-pulse'></div>
              </div>
            </CardContent>
          </Card>

          {/* Orders Card */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-purple-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-2 bg-purple-100 rounded-lg'>
                  <ShoppingCart className='w-6 h-6 text-purple-600' />
                </div>
                <ArrowUpRight className='w-4 h-4 text-purple-600' />
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>
                  Total Orders
                </p>
                <p className='text-3xl font-bold text-gray-900'>
                  {stats.totalOrders.toLocaleString()}
                </p>
              </div>
              <p className='text-sm text-gray-500'>Customer orders processed</p>
            </CardContent>
          </Card>

          {/* Products Card */}
          <Card className='relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group'>
            <div className='absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/10 to-orange-600/5 rounded-full -translate-y-16 translate-x-16'></div>
            <CardHeader className='pb-3'>
              <div className='flex items-center justify-between'>
                <div className='p-2 bg-orange-100 rounded-lg'>
                  <Package className='w-6 h-6 text-orange-600' />
                </div>
                <Badge
                  variant='secondary'
                  className='bg-orange-50 text-orange-700'
                >
                  Coming Soon
                </Badge>
              </div>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='space-y-1'>
                <p className='text-sm font-medium text-gray-600'>Products</p>
                <p className='text-3xl font-bold text-gray-900'>
                  {stats.totalProducts.toLocaleString()}
                </p>
              </div>
              <p className='text-sm text-gray-500'>Product catalog</p>
            </CardContent>
          </Card>
        </div>

        {/* Entity Breakdown & Quick Actions */}
        <div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
          {/* Entity Breakdown */}
          <div className='lg:col-span-2'>
            <Card className='border-0 shadow-lg'>
              <CardHeader className='pb-6'>
                <CardTitle className='flex items-center justify-between'>
                  <div className='flex items-center space-x-3'>
                    <div className='p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg'>
                      <BarChart3 className='w-5 h-5 text-white' />
                    </div>
                    <span className='text-xl font-semibold'>
                      Entity Overview
                    </span>
                  </div>
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={() => handleQuickAction('/admin/entities')}
                  >
                    <Eye className='w-4 h-4 mr-2' />
                    View All
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div className='group p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border border-blue-200 hover:shadow-md transition-all duration-300'>
                    <div className='flex items-center justify-between mb-3'>
                      <div className='flex items-center space-x-3'>
                        <div className='p-2 bg-blue-500 rounded-lg'>
                          <Building2 className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-semibold text-blue-900'>
                          Koperasi
                        </span>
                      </div>
                      <ArrowUpRight className='w-4 h-4 text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity' />
                    </div>
                    <p className='text-3xl font-bold text-blue-700'>
                      {stats.entityBreakdown.koperasi}
                    </p>
                    <p className='text-sm text-blue-600 mt-1'>
                      Cooperative entities
                    </p>
                  </div>

                  <div className='group p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border border-green-200 hover:shadow-md transition-all duration-300'>
                    <div className='flex items-center justify-between mb-3'>
                      <div className='flex items-center space-x-3'>
                        <div className='p-2 bg-green-500 rounded-lg'>
                          <ChefHat className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-semibold text-green-900'>
                          Dapur
                        </span>
                      </div>
                      <ArrowUpRight className='w-4 h-4 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity' />
                    </div>
                    <p className='text-3xl font-bold text-green-700'>
                      {stats.entityBreakdown.dapur}
                    </p>
                    <p className='text-sm text-green-600 mt-1'>
                      Kitchen facilities
                    </p>
                  </div>

                  <div className='group p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border border-purple-200 hover:shadow-md transition-all duration-300'>
                    <div className='flex items-center justify-between mb-3'>
                      <div className='flex items-center space-x-3'>
                        <div className='p-2 bg-purple-500 rounded-lg'>
                          <Truck className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-semibold text-purple-900'>
                          Supplier
                        </span>
                      </div>
                      <ArrowUpRight className='w-4 h-4 text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity' />
                    </div>
                    <p className='text-3xl font-bold text-purple-700'>
                      {stats.entityBreakdown.supplier}
                    </p>
                    <p className='text-sm text-purple-600 mt-1'>
                      Supply partners
                    </p>
                  </div>

                  <div className='group p-6 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border border-orange-200 hover:shadow-md transition-all duration-300'>
                    <div className='flex items-center justify-between mb-3'>
                      <div className='flex items-center space-x-3'>
                        <div className='p-2 bg-orange-500 rounded-lg'>
                          <GraduationCap className='w-5 h-5 text-white' />
                        </div>
                        <span className='font-semibold text-orange-900'>
                          Sekolah
                        </span>
                      </div>
                      <ArrowUpRight className='w-4 h-4 text-orange-600 opacity-0 group-hover:opacity-100 transition-opacity' />
                    </div>
                    <p className='text-3xl font-bold text-orange-700'>
                      {stats.entityBreakdown.sekolah}
                    </p>
                    <p className='text-sm text-orange-600 mt-1'>
                      Schools served
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className='border-0 shadow-lg'>
            <CardHeader className='pb-6'>
              <CardTitle className='flex items-center space-x-3'>
                <div className='p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg'>
                  <Zap className='w-5 h-5 text-white' />
                </div>
                <span className='text-xl font-semibold'>Quick Actions</span>
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <Button
                className='w-full justify-start h-12 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                onClick={() => handleQuickAction('/admin/users')}
              >
                <Users className='mr-3 h-5 w-5' />
                <span className='font-medium'>Manage Users</span>
              </Button>

              <Button
                className='w-full justify-start h-12 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                onClick={() => handleQuickAction('/admin/entities')}
              >
                <Building2 className='mr-3 h-5 w-5' />
                <span className='font-medium'>Manage Entities</span>
              </Button>

              <Button
                className='w-full justify-start h-12 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                onClick={() => handleQuickAction('/financial')}
              >
                <BarChart3 className='mr-3 h-5 w-5' />
                <span className='font-medium'>Financial Dashboard</span>
              </Button>

              <Button
                className='w-full justify-start h-12 bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white shadow-md hover:shadow-lg transition-all duration-300'
                onClick={() => handleQuickAction('/admin/settings')}
              >
                <Settings className='mr-3 h-5 w-5' />
                <span className='font-medium'>System Settings</span>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
