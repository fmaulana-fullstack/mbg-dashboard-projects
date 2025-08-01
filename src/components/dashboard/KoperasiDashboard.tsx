import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  ShoppingCart,
  Truck,
  Package,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Activity,
  Star,
  Printer,
  Factory,
  ChartBar,
  PieChart as PieChartIcon,
  Settings,
  FileText,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { activityLogService, ActivityLog } from "@/services/activityLogService";

interface KoperasiStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalExpenses: number;
  monthlyExpenses: number;
  profit: number;
  profitMargin: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalInventory: number;
  lowStockItems: number;
  activeDapurs: number;
  totalDapurs: number;
  activeSuppliers: number;
  totalSuppliers: number;
  customerSatisfaction: number;
  deliveryOnTime: number;
  qualityScore: number;
  recentDeliveries: number;
  upcomingDeliveries: number;
}

interface FinancialMetrics {
  revenue: {
    current: number;
    previous: number;
    growth: number;
  };
  expenses: {
    current: number;
    previous: number;
    growth: number;
  };
  profit: {
    current: number;
    previous: number;
    growth: number;
  };
  cashFlow: {
    inflow: number;
    outflow: number;
    net: number;
  };
}

interface OrderSummary {
  id: string;
  type: "purchase" | "sales";
  number: string;
  customer: string;
  amount: number;
  status: "pending" | "approved" | "processing" | "completed" | "cancelled";
  date: string;
  priority: "low" | "medium" | "high";
}

interface DapurSummary {
  id: string;
  name: string;
  code: string;
  status: "active" | "inactive" | "maintenance";
  production: number;
  capacity: number;
  efficiency: number;
  lastActivity: string;
}

// Use ActivityLog interface from service instead of local interface

const KoperasiDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  // Set tab aktif sesuai role user
  useEffect(() => {
    if (!activeTab && user) {
      if (user.role === "akunting" && user.entityType === "koperasi") {
        setActiveTab("quickactions");
      } else {
        setActiveTab("activities");
      }
    }
  }, [user, activeTab]);
  const [stats, setStats] = useState<KoperasiStats>({
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalExpenses: 0,
    monthlyExpenses: 0,
    profit: 0,
    profitMargin: 0,
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    totalInventory: 0,
    lowStockItems: 0,
    activeDapurs: 0,
    totalDapurs: 0,
    activeSuppliers: 0,
    totalSuppliers: 0,
    customerSatisfaction: 0,
    deliveryOnTime: 0,
    qualityScore: 0,
    recentDeliveries: 0,
    upcomingDeliveries: 0,
  });

  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetrics>({
    revenue: { current: 0, previous: 0, growth: 0 },
    expenses: { current: 0, previous: 0, growth: 0 },
    profit: { current: 0, previous: 0, growth: 0 },
    cashFlow: { inflow: 0, outflow: 0, net: 0 },
  });

  const [orderSummaries, setOrderSummaries] = useState<OrderSummary[]>([]);
  const [dapurSummaries, setDapurSummaries] = useState<DapurSummary[]>([]);
  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Real-time activities polling
  useEffect(() => {
    let stopPolling: (() => void) | null = null;

    const startRealTimeActivities = async () => {
      try {
        const poller = await activityLogService.getRealTimeActivities(
          20,
          7,
          (activities) => {
            setRecentActivities(activities);
          }
        );
        stopPolling = poller.stop;
      } catch (error) {
        console.error("Error starting real-time activities:", error);
      }
    };

    // Start real-time polling
    startRealTimeActivities();

    // Cleanup on unmount
    return () => {
      if (stopPolling) {
        stopPolling();
      }
    };
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock data - replace with actual API calls
      setStats({
        totalRevenue: 12500000,
        monthlyRevenue: 2500000,
        totalExpenses: 8500000,
        monthlyExpenses: 1800000,
        profit: 4000000,
        profitMargin: 32,
        totalOrders: 156,
        pendingOrders: 23,
        completedOrders: 133,
        totalInventory: 1250,
        lowStockItems: 12,
        activeDapurs: 8,
        totalDapurs: 10,
        activeSuppliers: 15,
        totalSuppliers: 18,
        customerSatisfaction: 94,
        deliveryOnTime: 98,
        qualityScore: 96,
        recentDeliveries: 45,
        upcomingDeliveries: 18,
      });

      setFinancialMetrics({
        revenue: { current: 2500000, previous: 2200000, growth: 13.6 },
        expenses: { current: 1800000, previous: 1650000, growth: 9.1 },
        profit: { current: 700000, previous: 550000, growth: 27.3 },
        cashFlow: { inflow: 2800000, outflow: 1900000, net: 900000 },
      });

      setOrderSummaries([
        {
          id: "1",
          type: "sales",
          number: "SO-2024-001",
          customer: "SD Negeri 1 Jakarta",
          amount: 2500000,
          status: "completed",
          date: "2024-01-15",
          priority: "high",
        },
        {
          id: "2",
          type: "purchase",
          number: "PO-2024-045",
          customer: "Supplier Beras Premium",
          amount: 1800000,
          status: "approved",
          date: "2024-01-14",
          priority: "medium",
        },
        {
          id: "3",
          type: "sales",
          number: "SO-2024-002",
          customer: "SMP Negeri 5 Bandung",
          amount: 3200000,
          status: "processing",
          date: "2024-01-13",
          priority: "high",
        },
      ]);

      setDapurSummaries([
        {
          id: "1",
          name: "Dapur Pusat Jakarta",
          code: "DPR001",
          status: "active",
          production: 850,
          capacity: 1000,
          efficiency: 85,
          lastActivity: "2 jam yang lalu",
        },
        {
          id: "2",
          name: "Dapur Cabang Bandung",
          code: "DPR002",
          status: "active",
          production: 720,
          capacity: 800,
          efficiency: 90,
          lastActivity: "1 jam yang lalu",
        },
        {
          id: "3",
          name: "Dapur Cabang Surabaya",
          code: "DPR003",
          status: "maintenance",
          production: 0,
          capacity: 600,
          efficiency: 0,
          lastActivity: "1 hari yang lalu",
        },
      ]);

      // Load real activities data
      try {
        const activitiesResponse = await activityLogService.getRecentActivities(
          20,
          7
        );
        setRecentActivities(activitiesResponse.activities);
      } catch (error) {
        console.error("Error loading activities:", error);
        // Fallback to empty array if API fails
        setRecentActivities([]);
      }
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
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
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
      case "approved":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("id-ID").format(num);
  };

  // Check if user is Akunting Koperasi
  const isAkuntingKoperasi =
    user?.role === "akunting" && user?.entityType === "koperasi";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            {/* <Building2 className="h-8 w-8 text-primary" /> */}
            {isAkuntingKoperasi
              ? "Akunting Koperasi Dashboard"
              : "Koperasi Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-2">
            Selamat datang di dashboard manajemen{" "}
            {user?.entityName || "Koperasi"}
          </p>
        </div>
      </div>

      {/* Quick Stats - Only show for non-akunting koperasi users */}
      {!isAkuntingKoperasi && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Revenue Bulan Ini
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(stats.monthlyRevenue)}
              </div>
              <p className="text-xs text-muted-foreground">
                +{financialMetrics.revenue.growth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Orders
              </CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatNumber(stats.totalOrders)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.pendingOrders} pending, {stats.completedOrders} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Profit Margin
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.profitMargin}%</div>
              <p className="text-xs text-muted-foreground">
                +{financialMetrics.profit.growth}% dari bulan lalu
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Customer Satisfaction
              </CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.customerSatisfaction}%
              </div>
              <p className="text-xs text-muted-foreground">
                +2.1% dari bulan lalu
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList
          className={`grid w-full ${isAkuntingKoperasi ? "grid-cols-2" : "grid-cols-6"}`}
        >
          {!isAkuntingKoperasi && (
            <>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="financial">Financial</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
              <TabsTrigger value="dapurs">Dapurs</TabsTrigger>
            </>
          )}
          <TabsTrigger value="quickactions">Quick Actions</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        {/* Overview Tab - Only for non-akunting koperasi users */}
        {!isAkuntingKoperasi && (
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Financial Summary */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Financial Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(financialMetrics.revenue.current)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Revenue
                      </div>
                      <div className="text-xs text-green-600">
                        +{financialMetrics.revenue.growth}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">
                        {formatCurrency(financialMetrics.expenses.current)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Expenses
                      </div>
                      <div className="text-xs text-red-600">
                        +{financialMetrics.expenses.growth}%
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {formatCurrency(financialMetrics.profit.current)}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Profit
                      </div>
                      <div className="text-xs text-blue-600">
                        +{financialMetrics.profit.growth}%
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Cash Flow</span>
                      <span className="font-medium">
                        {formatCurrency(financialMetrics.cashFlow.net)}
                      </span>
                    </div>
                    <Progress
                      value={Math.abs(
                        (financialMetrics.cashFlow.net /
                          financialMetrics.cashFlow.inflow) *
                          100
                      )}
                      className="h-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>
                        In: {formatCurrency(financialMetrics.cashFlow.inflow)}
                      </span>
                      <span>
                        Out: {formatCurrency(financialMetrics.cashFlow.outflow)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Dapur Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Factory className="h-5 w-5" />
                    Dapur Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Active Dapurs</span>
                      <span className="font-medium">
                        {stats.activeDapurs}/{stats.totalDapurs}
                      </span>
                    </div>
                    <Progress
                      value={(stats.activeDapurs / stats.totalDapurs) * 100}
                      className="h-2"
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Total Production</span>
                      <span className="font-medium">
                        {formatNumber(stats.totalInventory)}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Across all dapurs
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Quality Score</span>
                      <span className="font-medium">{stats.qualityScore}%</span>
                    </div>
                    <Progress value={stats.qualityScore} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}

        {/* Financial Tab - Only for non-akunting koperasi users */}
        {!isAkuntingKoperasi && (
          <TabsContent value="financial" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ChartBar className="h-5 w-5" />
                    Revenue vs Expenses
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Revenue</span>
                        <span className="font-medium">
                          {formatCurrency(financialMetrics.revenue.current)}
                        </span>
                      </div>
                      <Progress value={100} className="h-2 bg-green-100" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Expenses</span>
                        <span className="font-medium">
                          {formatCurrency(financialMetrics.expenses.current)}
                        </span>
                      </div>
                      <Progress
                        value={
                          (financialMetrics.expenses.current /
                            financialMetrics.revenue.current) *
                          100
                        }
                        className="h-2 bg-red-100"
                      />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Net Profit</span>
                        <span className="font-bold text-green-600">
                          {formatCurrency(financialMetrics.profit.current)}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Growth Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Revenue Growth</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-green-600 font-medium">
                          +{financialMetrics.revenue.growth}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Expense Growth</span>
                      <div className="flex items-center gap-1">
                        <TrendingDown className="h-4 w-4 text-red-500" />
                        <span className="text-red-600 font-medium">
                          +{financialMetrics.expenses.growth}%
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Profit Growth</span>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-green-600 font-medium">
                          +{financialMetrics.profit.growth}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        )}

        {/* Orders Tab - Only for non-akunting koperasi users */}
        {!isAkuntingKoperasi && (
          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Recent Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {orderSummaries.map((order) => (
                    <div key={order.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{order.number}</h3>
                          <Badge
                            variant={
                              order.type === "sales" ? "default" : "secondary"
                            }
                          >
                            {order.type.toUpperCase()}
                          </Badge>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {formatCurrency(order.amount)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {order.date}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">
                          {order.customer}
                        </span>
                        <Badge className={getPriorityColor(order.priority)}>
                          {order.priority}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

        {/* Dapurs Tab - Only for non-akunting koperasi users */}
        {!isAkuntingKoperasi && (
          <TabsContent value="dapurs" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5" />
                  Dapur Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {dapurSummaries.map((dapur) => (
                    <div key={dapur.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{dapur.name}</h3>
                          <Badge variant="outline">{dapur.code}</Badge>
                          <Badge className={getStatusColor(dapur.status)}>
                            {dapur.status}
                          </Badge>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">
                            {formatNumber(dapur.production)}/
                            {formatNumber(dapur.capacity)}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {dapur.efficiency}% efficiency
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Production Progress</span>
                          <span className="text-sm">
                            {Math.round(
                              (dapur.production / dapur.capacity) * 100
                            )}
                            %
                          </span>
                        </div>
                        <Progress
                          value={(dapur.production / dapur.capacity) * 100}
                          className="h-2"
                        />
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        Last activity: {dapur.lastActivity}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}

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
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 border rounded-lg"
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
                          className={`text-xs ${getPriorityColor(activity.priority)}`}
                        >
                          {activity.priority}
                        </Badge>
                        {activity.amount && (
                          <span className="text-xs font-medium text-green-600">
                            {formatCurrency(activity.amount)}
                          </span>
                        )}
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
              onClick={() => handleQuickAction("/purchase")}
            >
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-semibold">Create Purchase Order</h3>
                <p className="text-sm text-muted-foreground">
                  Order from suppliers
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/sales-management")}
            >
              <CardContent className="p-6 text-center">
                <Truck className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold">Create Sales Order</h3>
                <p className="text-sm text-muted-foreground">
                  Process customer orders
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
              onClick={() => handleQuickAction("/reports")}
            >
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
                <h3 className="font-semibold">View Reports</h3>
                <p className="text-sm text-muted-foreground">
                  Business analytics
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/invoice")}
            >
              <CardContent className="p-6 text-center">
                <FileText className="h-8 w-8 mx-auto mb-2 text-gray-600" />
                <h3 className="font-semibold">Invoice</h3>
                <p className="text-sm text-muted-foreground">Manage invoices</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default KoperasiDashboard;
