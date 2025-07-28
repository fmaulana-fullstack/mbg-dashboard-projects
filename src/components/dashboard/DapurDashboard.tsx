import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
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
  Salad,
  Soup,
  Cake,
  IceCream,
  Printer,
  RefreshCw,
  Download,
  Filter,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ProgressLoading } from "@/components/ui/loading";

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
  recentDeliveries: number;
  upcomingDeliveries: number;
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
}

interface ProductionItem {
  id: string;
  name: string;
  quantity: number;
  target: number;
  status: "completed" | "in_progress" | "pending" | "delayed";
  startTime: string;
  estimatedCompletion: string;
  assignedStaff: string[];
  priority: "low" | "medium" | "high";
  recipe: string;
}

interface StockAlert {
  id: string;
  itemName: string;
  currentStock: number;
  minStock: number;
  urgency: "low" | "medium" | "high" | "critical";
  lastUpdated: string;
  supplier: string;
  estimatedDelivery?: string;
}

interface RecentActivity {
  id: string;
  type:
    | "production"
    | "purchase"
    | "delivery"
    | "stock"
    | "maintenance"
    | "staff";
  message: string;
  time: string;
  status: "completed" | "pending" | "warning" | "error";
  priority: "low" | "medium" | "high";
  entity?: string;
}

interface QuickMetric {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  color: string;
}

const DapurDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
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
    recentDeliveries: 0,
    upcomingDeliveries: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
  });

  const [productionItems, setProductionItems] = useState<ProductionItem[]>([]);
  const [stockAlerts, setStockAlerts] = useState<StockAlert[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [quickMetrics, setQuickMetrics] = useState<QuickMetric[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock data - replace with actual API calls
      const mockStats: DapurStats = {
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
        recentDeliveries: 23,
        upcomingDeliveries: 7,
        totalRevenue: 45000000,
        totalExpenses: 32000000,
        netProfit: 13000000,
      };

      setStats(mockStats);

      const mockProductionItems: ProductionItem[] = [
        {
          id: "1",
          name: "Nasi Gudeg",
          quantity: 85,
          target: 100,
          status: "in_progress",
          startTime: "08:00",
          estimatedCompletion: "12:00",
          assignedStaff: ["Chef Budi", "Asisten Sari"],
          priority: "high",
          recipe: "Gudeg Special",
        },
        {
          id: "2",
          name: "Sayur Lodeh",
          quantity: 100,
          target: 100,
          status: "completed",
          startTime: "07:30",
          estimatedCompletion: "10:30",
          assignedStaff: ["Chef Rina"],
          priority: "medium",
          recipe: "Lodeh Traditional",
        },
        {
          id: "3",
          name: "Ayam Goreng",
          quantity: 45,
          target: 80,
          status: "pending",
          startTime: "09:00",
          estimatedCompletion: "11:00",
          assignedStaff: ["Chef Ahmad"],
          priority: "high",
          recipe: "Ayam Goreng Crispy",
        },
        {
          id: "4",
          name: "Es Teh Manis",
          quantity: 120,
          target: 150,
          status: "in_progress",
          startTime: "10:00",
          estimatedCompletion: "11:30",
          assignedStaff: ["Asisten Dewi"],
          priority: "low",
          recipe: "Teh Manis Segar",
        },
      ];

      setProductionItems(mockProductionItems);

      const mockStockAlerts: StockAlert[] = [
        {
          id: "1",
          itemName: "Daging Ayam",
          currentStock: 15,
          minStock: 20,
          urgency: "high",
          lastUpdated: "2 jam yang lalu",
          supplier: "PT Sumber Ayam",
          estimatedDelivery: "Besok 08:00",
        },
        {
          id: "2",
          itemName: "Beras Premium",
          currentStock: 8,
          minStock: 10,
          urgency: "medium",
          lastUpdated: "1 jam yang lalu",
          supplier: "Toko Beras Jaya",
        },
        {
          id: "3",
          itemName: "Minyak Goreng",
          currentStock: 3,
          minStock: 5,
          urgency: "critical",
          lastUpdated: "30 menit yang lalu",
          supplier: "PT Minyak Sejahtera",
          estimatedDelivery: "Hari ini 15:00",
        },
        {
          id: "4",
          itemName: "Gula Pasir",
          currentStock: 12,
          minStock: 15,
          urgency: "low",
          lastUpdated: "3 jam yang lalu",
          supplier: "Toko Gula Makmur",
        },
      ];

      setStockAlerts(mockStockAlerts);

      const mockRecentActivities: RecentActivity[] = [
        {
          id: "1",
          type: "production",
          message: "Produksi nasi gudeg 100 porsi selesai",
          time: "2 jam yang lalu",
          status: "completed",
          priority: "high",
          entity: "Dapur Utama",
        },
        {
          id: "2",
          type: "purchase",
          message: "PR-2024-045 untuk beras 50kg diajukan",
          time: "4 jam yang lalu",
          status: "pending",
          priority: "medium",
          entity: "Dapur Utama",
        },
        {
          id: "3",
          type: "delivery",
          message: "Ompreng #001 dipinjam ke SD Negeri 2",
          time: "6 jam yang lalu",
          status: "completed",
          priority: "low",
          entity: "Dapur Utama",
        },
        {
          id: "4",
          type: "stock",
          message: "Stock daging ayam hampir habis",
          time: "8 jam yang lalu",
          status: "warning",
          priority: "high",
          entity: "Dapur Utama",
        },
        {
          id: "5",
          type: "production",
          message: "Produksi sayur lodeh dimulai",
          time: "10 jam yang lalu",
          status: "completed",
          priority: "medium",
          entity: "Dapur Utama",
        },
      ];

      setRecentActivities(mockRecentActivities);

      // Set quick metrics
      setQuickMetrics([
        {
          title: "Produksi Hari Ini",
          value: mockStats.todayProduction,
          change: 12.5,
          icon: <Factory className="h-4 w-4" />,
          color: "text-blue-600",
        },
        {
          title: "Purchase Requests",
          value: mockStats.pendingRequests,
          change: -2,
          icon: <ShoppingCart className="h-4 w-4" />,
          color: "text-orange-600",
        },
        {
          title: "Stock Alert",
          value: mockStats.lowStockItems,
          change: 1,
          icon: <AlertTriangle className="h-4 w-4" />,
          color: "text-red-600",
        },
        {
          title: "Efisiensi",
          value: `${mockStats.efficiency}%`,
          change: 2.1,
          icon: <TrendingUp className="h-4 w-4" />,
          color: "text-green-600",
        },
      ]);

    } catch (error) {
      console.error("Error loading dashboard data:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    try {
      await loadDashboardData();
      toast({
        title: "Success",
        description: "Dashboard data refreshed successfully",
      });
    } catch (error) {
      console.error("Error refreshing data:", error);
      toast({
        title: "Error",
        description: "Failed to refresh data",
        variant: "destructive",
      });
    } finally {
      setRefreshing(false);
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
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
            Selamat datang di dashboard operasional dapur{" "}
            {user?.entityName || "Dapur"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={refreshData}
            disabled={refreshing}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </Button>
          <Badge variant="secondary" className="text-sm">
            {user?.entityId || "DPR001"}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Kapasitas: 1000 porsi/hari
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {metric.title}
              </CardTitle>
              <div className={metric.color}>
                {metric.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className="text-xs text-muted-foreground">
                {metric.change > 0 ? "+" : ""}{metric.change}% dari kemarin
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-green-600 font-medium">
              Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {formatCurrency(stats.totalRevenue)}
            </div>
            <p className="text-xs text-green-600">
              Bulan ini
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-red-600 font-medium">
              Total Expenses
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">
              {formatCurrency(stats.totalExpenses)}
            </div>
            <p className="text-xs text-red-600">
              Bulan ini
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-blue-600 font-medium">
              Net Profit
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              {formatCurrency(stats.netProfit)}
            </div>
            <p className="text-xs text-blue-600">
              Margin: {((stats.netProfit / stats.totalRevenue) * 100).toFixed(1)}%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="quickactions">Quick Actions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Activities */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Activities
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivities.slice(0, 5).map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {getStatusIcon(activity.status)}
                      <div className="flex-1">
                        <p className="text-sm font-medium">{activity.message}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-muted-foreground">
                            {activity.time}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {activity.type}
                          </Badge>
                          <Badge
                            className={`text-xs ${getStatusColor(activity.status)}`}
                          >
                            {activity.priority}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Stock Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Stock Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {stockAlerts.slice(0, 4).map((alert) => (
                    <div
                      key={alert.id}
                      className={`border rounded-lg p-3 ${getUrgencyColor(alert.urgency)}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-sm">{alert.itemName}</h3>
                          <p className="text-xs">
                            Stock: {alert.currentStock} | Min: {alert.minStock}
                          </p>
                          <p className="text-xs">Supplier: {alert.supplier}</p>
                          {alert.estimatedDelivery && (
                            <p className="text-xs text-green-600">
                              Delivery: {alert.estimatedDelivery}
                            </p>
                          )}
                        </div>
                        <Badge
                          variant={
                            alert.urgency === "critical"
                              ? "destructive"
                              : "secondary"
                          }
                          className="text-xs"
                        >
                          {alert.urgency.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                  ))}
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
                  <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{item.name}</h3>
                        <Badge className={`text-xs ${getPriorityColor(item.priority)}`}>
                          {item.priority.toUpperCase()}
                        </Badge>
                      </div>
                      <Badge
                        variant={
                          item.status === "completed" ? "default" : "secondary"
                        }
                      >
                        {item.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-muted-foreground">Progress:</span>
                        <div className="flex items-center gap-2">
                          <Progress
                            value={(item.quantity / item.target) * 100}
                            className="flex-1 h-2"
                          />
                          <span>
                            {Math.round((item.quantity / item.target) * 100)}%
                          </span>
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Quantity:</span>
                        <div className="font-medium">
                          {item.quantity}/{item.target}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div>Recipe: {item.recipe}</div>
                      <div>Staff: {item.assignedStaff.join(", ")}</div>
                      <div>Time: {item.startTime} - {item.estimatedCompletion}</div>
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
                Stock Alerts & Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stockAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`border rounded-lg p-4 ${getUrgencyColor(alert.urgency)}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{alert.itemName}</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                          <div>
                            <span className="text-muted-foreground">Current Stock:</span>
                            <div className="font-medium">{alert.currentStock}</div>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Min Stock:</span>
                            <div className="font-medium">{alert.minStock}</div>
                          </div>
                        </div>
                        <div className="text-xs mt-2 space-y-1">
                          <div>Supplier: {alert.supplier}</div>
                          <div>Last Updated: {alert.lastUpdated}</div>
                          {alert.estimatedDelivery && (
                            <div className="text-green-600">
                              Estimated Delivery: {alert.estimatedDelivery}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <Badge
                          variant={
                            alert.urgency === "critical"
                              ? "destructive"
                              : "secondary"
                          }
                        >
                          {alert.urgency.toUpperCase()}
                        </Badge>
                        <Button size="sm" variant="outline">
                          Create PR
                        </Button>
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
            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/purchase-request")}
            >
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-semibold">Create Purchase Request</h3>
                <p className="text-sm text-muted-foreground">
                  Request new supplies
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/manufacturing")}
            >
              <CardContent className="p-6 text-center">
                <Factory className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold">Start Production</h3>
                <p className="text-sm text-muted-foreground">
                  Begin food production
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/inventory")}
            >
              <CardContent className="p-6 text-center">
                <Package className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <h3 className="font-semibold">Check Inventory</h3>
                <p className="text-sm text-muted-foreground">
                  View stock levels
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/delivery-note")}
            >
              <CardContent className="p-6 text-center">
                <Truck className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <h3 className="font-semibold">Create Delivery</h3>
                <p className="text-sm text-muted-foreground">
                  Prepare delivery note
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/reports")}
            >
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
                <h3 className="font-semibold">View Reports</h3>
                <p className="text-sm text-muted-foreground">
                  Production reports
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/printer-settings")}
            >
              <CardContent className="p-6 text-center">
                <Printer className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                <h3 className="font-semibold">Print Settings</h3>
                <p className="text-sm text-muted-foreground">
                  Configure printing
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DapurDashboard;
