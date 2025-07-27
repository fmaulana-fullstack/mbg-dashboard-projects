import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  ChefHat,
  ShoppingCart,
  Factory,
  Package,
  Truck,
  Users,
  Calendar,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  Eye,
  BarChart3,
  Thermometer,
  Utensils,
  ChefHat as ChefHatIcon,
  Wifi,
  Battery,
  Activity,
  Target,
  Award,
  Zap,
  Heart,
  Star,
  Gift,
  Coffee,
  Pizza,
  // Hamburger,
  Salad,
  Soup,
  Cake,
  IceCream,
  Printer
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { ProgressLoading } from '@/components/ui/loading';

interface DapurStats {
  totalProduction: number;
  todayProduction: number;
  pendingRequests: number;
  lowStockItems: number;
  activeOrders: number;
  completedOrders: number;
  efficiency: number;
  qualityScore: number;
  staffOnDuty: number;
  totalStaff: number;
  equipmentStatus: {
    working: number;
    maintenance: number;
    broken: number;
  };
  recentDeliveries: number;
  upcomingDeliveries: number;
}

interface ProductionItem {
  id: string;
  name: string;
  quantity: number;
  target: number;
  status: 'completed' | 'in_progress' | 'pending' | 'delayed';
  startTime: string;
  estimatedCompletion: string;
  assignedStaff: string[];
}

interface StockAlert {
  id: string;
  itemName: string;
  currentStock: number;
  minStock: number;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  lastUpdated: string;
}

interface RecentActivity {
  id: string;
  type: 'production' | 'purchase' | 'delivery' | 'stock' | 'maintenance' | 'staff';
  message: string;
  time: string;
  status: 'completed' | 'pending' | 'warning' | 'error';
  priority: 'low' | 'medium' | 'high';
}

const DapurDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DapurStats>({
    totalProduction: 0,
    todayProduction: 0,
    pendingRequests: 0,
    lowStockItems: 0,
    activeOrders: 0,
    completedOrders: 0,
    efficiency: 0,
    qualityScore: 0,
    staffOnDuty: 0,
    totalStaff: 0,
    equipmentStatus: {
      working: 0,
      maintenance: 0,
      broken: 0
    },
    recentDeliveries: 0,
    upcomingDeliveries: 0
  });

  const [productionItems, setProductionItems] = useState<ProductionItem[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock data - replace with actual API calls
      setStats({
        totalProduction: 1250,
        todayProduction: 156,
        pendingRequests: 8,
        lowStockItems: 5,
        activeOrders: 12,
        completedOrders: 89,
        efficiency: 87,
        qualityScore: 94,
        staffOnDuty: 8,
        totalStaff: 12,
        equipmentStatus: {
          working: 15,
          maintenance: 2,
          broken: 1
        },
        recentDeliveries: 23,
        upcomingDeliveries: 7
      });

      setProductionItems([
        {
          id: '1',
          name: 'Nasi Gudeg',
          quantity: 85,
          target: 100,
          status: 'in_progress',
          startTime: '08:00',
          estimatedCompletion: '12:00',
          assignedStaff: ['Chef Budi', 'Asisten Sari']
        },
        {
          id: '2',
          name: 'Sayur Lodeh',
          quantity: 100,
          target: 100,
          status: 'completed',
          startTime: '07:30',
          estimatedCompletion: '10:30',
          assignedStaff: ['Chef Rina']
        },
        {
          id: '3',
          name: 'Ayam Goreng',
          quantity: 45,
          target: 80,
          status: 'pending',
          startTime: '09:00',
          estimatedCompletion: '11:00',
          assignedStaff: ['Chef Ahmad']
        }
      ]);

      setStockAlerts([
        {
          id: '1',
          itemName: 'Daging Ayam',
          currentStock: 15,
          minStock: 20,
          urgency: 'high',
          lastUpdated: '2 jam yang lalu'
        },
        {
          id: '2',
          itemName: 'Beras Premium',
          currentStock: 8,
          minStock: 10,
          urgency: 'medium',
          lastUpdated: '1 jam yang lalu'
        },
        {
          id: '3',
          itemName: 'Minyak Goreng',
          currentStock: 3,
          minStock: 5,
          urgency: 'critical',
          lastUpdated: '30 menit yang lalu'
        }
      ]);

      setRecentActivities([
        {
          id: '1',
          type: 'production',
          message: 'Produksi nasi gudeg 100 porsi selesai',
          time: '2 jam yang lalu',
          status: 'completed',
          priority: 'high'
        },
        {
          id: '2',
          type: 'purchase',
          message: 'PR-2024-045 untuk beras 50kg diajukan',
          time: '4 jam yang lalu',
          status: 'pending',
          priority: 'medium'
        },
        {
          id: '3',
          type: 'delivery',
          message: 'Ompreng #001 dipinjam ke SD Negeri 2',
          time: '6 jam yang lalu',
          status: 'completed',
          priority: 'low'
        },
        {
          id: '4',
          type: 'stock',
          message: 'Stock daging ayam hampir habis',
          time: '8 jam yang lalu',
          status: 'warning',
          priority: 'high'
        }
      ]);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (route: string) => {
    navigate(route);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case "warning":
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "warning":
        return "bg-orange-100 text-orange-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-200";
      case "high":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    if (percentage >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  if (loading) {
    return <ProgressLoading progress={100} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ChefHat className="h-8 w-8 text-primary" />
            Dapur Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Selamat datang di dashboard operasional dapur {user?.entityName || 'Dapur'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">
            {user?.entityId || 'DPR001'}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Kapasitas: 1000 porsi/hari
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Produksi Hari Ini</CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayProduction}</div>
            <p className="text-xs text-muted-foreground">
              +{Math.round((stats.todayProduction / stats.totalProduction) * 100)}% dari target
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Purchase Requests</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingRequests}</div>
            <p className="text-xs text-muted-foreground">
              Menunggu persetujuan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Alert</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.lowStockItems}</div>
            <p className="text-xs text-muted-foreground">
              Item perlu restock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efisiensi</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.efficiency}%</div>
            <p className="text-xs text-muted-foreground">
              +2.1% dari kemarin
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
          <TabsTrigger value="quickactions">Quick Actions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Production Progress */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5" />
                  Production Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {productionItems.map((item) => (
                  <div key={item.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.name}</span>
                        <Badge variant={item.status === 'completed' ? 'default' : 'secondary'}>
                          {item.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {item.quantity}/{item.target}
                      </span>
                    </div>
                    <Progress 
                      value={(item.quantity / item.target) * 100} 
                      className="h-2"
                    />
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Staff: {item.assignedStaff.join(', ')}</span>
                      <span>{item.startTime} - {item.estimatedCompletion}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Staff & Equipment Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Staff & Equipment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Staff on Duty</span>
                    <span className="font-medium">{stats.staffOnDuty}/{stats.totalStaff}</span>
                  </div>
                  <Progress value={(stats.staffOnDuty / stats.totalStaff) * 100} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Equipment Status</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        Working
                      </span>
                      <span>{stats.equipmentStatus.working}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                        Maintenance
                      </span>
                      <span>{stats.equipmentStatus.maintenance}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        Broken
                      </span>
                      <span>{stats.equipmentStatus.broken}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Production Tab */}
        <TabsContent value="production" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5" />
                Production Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {productionItems.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold">{item.name}</h3>
                      <Badge variant={item.status === 'completed' ? 'default' : 'secondary'}>
                        {item.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Progress:</span>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(item.quantity / item.target) * 100} 
                            className="flex-1 h-2"
                          />
                          <span>{Math.round((item.quantity / item.target) * 100)}%</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Quantity:</span>
                        <div className="font-medium">{item.quantity}/{item.target}</div>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-muted-foreground">
                      Staff: {item.assignedStaff.join(', ')} | Time: {item.startTime} - {item.estimatedCompletion}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Stock Tab */}
        <TabsContent value="stock" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stockAlerts.map((alert) => (
                  <div key={alert.id} className={`border rounded-lg p-4 ${getUrgencyColor(alert.urgency)}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold">{alert.itemName}</h3>
                        <p className="text-sm">
                          Current: {alert.currentStock} | Min: {alert.minStock}
                        </p>
                        <p className="text-xs">Updated: {alert.lastUpdated}</p>
                      </div>
                      <Badge variant={alert.urgency === 'critical' ? 'destructive' : 'secondary'}>
                        {alert.urgency.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activities Tab */}
        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Activities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    {getStatusIcon(activity.status)}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.message}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-muted-foreground">{activity.time}</span>
                        <Badge variant="outline" className="text-xs">
                          {activity.type}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(activity.status)}`}>
                          {activity.priority}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quick Actions Tab */}
        <TabsContent value="quickactions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:shadow-md transition-shadow" 
                  onClick={() => handleQuickAction('/purchase-request')}>
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-semibold">Create Purchase Request</h3>
                <p className="text-sm text-muted-foreground">Request new supplies</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('/manufacturing')}>
              <CardContent className="p-6 text-center">
                <Factory className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold">Start Production</h3>
                <p className="text-sm text-muted-foreground">Begin food production</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('/inventory')}>
              <CardContent className="p-6 text-center">
                <Package className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <h3 className="font-semibold">Check Inventory</h3>
                <p className="text-sm text-muted-foreground">View stock levels</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('/delivery-note')}>
              <CardContent className="p-6 text-center">
                <Truck className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <h3 className="font-semibold">Create Delivery</h3>
                <p className="text-sm text-muted-foreground">Prepare delivery note</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('/reports')}>
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
                <h3 className="font-semibold">View Reports</h3>
                <p className="text-sm text-muted-foreground">Production reports</p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction('/printer-settings')}>
              <CardContent className="p-6 text-center">
                <Printer className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                <h3 className="font-semibold">Print Settings</h3>
                <p className="text-sm text-muted-foreground">Configure printing</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DapurDashboard; 