import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Package,
  ShoppingCart,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  Activity,
  Star,
  PieChart as PieChartIcon,
  Eye,
  DollarSign,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ProgressLoading } from "@/components/ui/loading";

interface SupplierStats {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  completedOrders: number;
  totalRevenue: number;
  monthlyRevenue: number;
  totalProducts: number;
  activeProducts: number;
  customerSatisfaction: number;
  deliveryOnTime: number;
  qualityScore: number;
  recentDeliveries: number;
  upcomingDeliveries: number;
  totalCustomers: number;
  activeCustomers: number;
  averageOrderValue: number;
  orderGrowth: number;
  revenueGrowth: number;
  profitMargin: number;
  totalProfit: number;
}

interface OrderSummary {
  id: string;
  orderNumber: string;
  customerName: string;
  totalAmount: number;
  status: string;
  orderDate: Date;
  expectedDelivery: Date;
  items: number;
  priority: "low" | "normal" | "high" | "urgent";
}

interface ProductSummary {
  id: string;
  name: string;
  category: string;
  stockLevel: number;
  reorderPoint: number;
  unitPrice: number;
  totalSales: number;
  status: "active" | "inactive" | "discontinued";
}

interface RecentActivity {
  id: string;
  type:
    | "order_received"
    | "order_confirmed"
    | "delivery_sent"
    | "payment_received"
    | "product_updated";
  title: string;
  description: string;
  timestamp: Date;
  status: "success" | "warning" | "error" | "info";
}

interface FinancialMetrics {
  revenue: { current: number; previous: number; growth: number };
  orders: { current: number; previous: number; growth: number };
  profit: { current: number; previous: number; growth: number };
  cashFlow: { inflow: number; outflow: number; net: number };
}

const SupplierDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<SupplierStats>({
    totalOrders: 0,
    pendingOrders: 0,
    confirmedOrders: 0,
    completedOrders: 0,
    totalRevenue: 0,
    monthlyRevenue: 0,
    totalProducts: 0,
    activeProducts: 0,
    customerSatisfaction: 0,
    deliveryOnTime: 0,
    qualityScore: 0,
    recentDeliveries: 0,
    upcomingDeliveries: 0,
    totalCustomers: 0,
    activeCustomers: 0,
    averageOrderValue: 0,
    orderGrowth: 0,
    revenueGrowth: 0,
    profitMargin: 0,
    totalProfit: 0,
  });

  const [financialMetrics, setFinancialMetrics] = useState<FinancialMetrics>({
    revenue: { current: 0, previous: 0, growth: 0 },
    orders: { current: 0, previous: 0, growth: 0 },
    profit: { current: 0, previous: 0, growth: 0 },
    cashFlow: { inflow: 0, outflow: 0, net: 0 },
  });

  const [orderSummaries, setOrderSummaries] = useState<OrderSummary[]>([]);
  const [productSummaries, setProductSummaries] = useState<ProductSummary[]>(
    []
  );
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    []
  );

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock data - replace with actual API calls
      setStats({
        totalOrders: 156,
        pendingOrders: 23,
        confirmedOrders: 89,
        completedOrders: 44,
        totalRevenue: 125000000,
        monthlyRevenue: 25000000,
        totalProducts: 89,
        activeProducts: 76,
        customerSatisfaction: 94,
        deliveryOnTime: 98,
        qualityScore: 96,
        recentDeliveries: 45,
        upcomingDeliveries: 18,
        totalCustomers: 12,
        activeCustomers: 10,
        averageOrderValue: 800000,
        orderGrowth: 15.6,
        revenueGrowth: 12.3,
        profitMargin: 28,
        totalProfit: 35000000,
      });

      setFinancialMetrics({
        revenue: { current: 25000000, previous: 22000000, growth: 13.6 },
        orders: { current: 45, previous: 39, growth: 15.4 },
        profit: { current: 7000000, previous: 6000000, growth: 16.7 },
        cashFlow: { inflow: 28000000, outflow: 21000000, net: 7000000 },
      });

      setOrderSummaries([
        {
          id: "1",
          orderNumber: "PO-2024-089",
          customerName: "Koperasi MBG",
          totalAmount: 12500000,
          status: "pending",
          orderDate: new Date("2024-01-15"),
          expectedDelivery: new Date("2024-01-20"),
          items: 8,
          priority: "high",
        },
        {
          id: "2",
          orderNumber: "PO-2024-090",
          customerName: "Dapur Jakarta",
          totalAmount: 8500000,
          status: "confirmed",
          orderDate: new Date("2024-01-14"),
          expectedDelivery: new Date("2024-01-18"),
          items: 5,
          priority: "normal",
        },
        {
          id: "3",
          orderNumber: "PO-2024-091",
          customerName: "Koperasi MBG",
          totalAmount: 15600000,
          status: "completed",
          orderDate: new Date("2024-01-10"),
          expectedDelivery: new Date("2024-01-15"),
          items: 12,
          priority: "urgent",
        },
      ]);

      setProductSummaries([
        {
          id: "1",
          name: "Beras Premium",
          category: "Bahan Pokok",
          stockLevel: 500,
          reorderPoint: 100,
          unitPrice: 12000,
          totalSales: 2500,
          status: "active",
        },
        {
          id: "2",
          name: "Daging Sapi",
          category: "Protein",
          stockLevel: 75,
          reorderPoint: 50,
          unitPrice: 85000,
          totalSales: 800,
          status: "active",
        },
        {
          id: "3",
          name: "Sayur Segar",
          category: "Sayuran",
          stockLevel: 200,
          reorderPoint: 80,
          unitPrice: 15000,
          totalSales: 1200,
          status: "active",
        },
      ]);

      setRecentActivities([
        {
          id: "1",
          type: "order_received",
          title: "PO Baru Diterima",
          description: "PO-2024-089 dari Koperasi MBG untuk beras 500kg",
          timestamp: new Date("2024-01-15T10:30:00"),
          status: "info",
        },
        {
          id: "2",
          type: "order_confirmed",
          title: "PO Dikonfirmasi",
          description: "PO-2024-090 dikonfirmasi untuk pengiriman 18 Jan",
          timestamp: new Date("2024-01-15T09:15:00"),
          status: "success",
        },
        {
          id: "3",
          type: "delivery_sent",
          title: "Pengiriman Dikirim",
          description: "Pengiriman PO-2024-087 ke Dapur Bandung",
          timestamp: new Date("2024-01-15T08:00:00"),
          status: "success",
        },
        {
          id: "4",
          type: "payment_received",
          title: "Pembayaran Diterima",
          description: "Pembayaran Rp 12.5M untuk PO-2024-085",
          timestamp: new Date("2024-01-14T16:45:00"),
          status: "success",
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "text-yellow-600 bg-yellow-100";
      case "confirmed":
        return "text-blue-600 bg-blue-100";
      case "completed":
        return "text-green-600 bg-green-100";
      case "cancelled":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "text-red-600 bg-red-100";
      case "high":
        return "text-orange-600 bg-orange-100";
      case "normal":
        return "text-blue-600 bg-blue-100";
      case "low":
        return "text-green-600 bg-green-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "order_received":
        return <ShoppingCart className="h-4 w-4" />;
      case "order_confirmed":
        return <CheckCircle className="h-4 w-4" />;
      case "delivery_sent":
        return <Truck className="h-4 w-4" />;
      case "payment_received":
        return <DollarSign className="h-4 w-4" />;
      case "product_updated":
        return <Package className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case "success":
        return "text-green-600";
      case "warning":
        return "text-yellow-600";
      case "error":
        return "text-red-600";
      case "info":
        return "text-blue-600";
      default:
        return "text-gray-600";
    }
  };

  if (loading) {
    return <ProgressLoading progress={0} />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            {/* <Building2 className="h-8 w-8 text-primary" /> */}
            Supplier Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Selamat datang di dashboard supplier{" "}
            {user?.entityName || "Supplier"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">
            {user?.entityId || "SUP001"}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Supplier Terpercaya
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Orders
                </p>
                <p className="text-2xl font-bold">{stats.totalOrders}</p>
                <p className="text-xs text-green-600">
                  +{stats.orderGrowth}% dari bulan lalu
                </p>
              </div>
              <ShoppingCart className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Revenue Bulanan
                </p>
                <p className="text-2xl font-bold">
                  Rp {(stats.monthlyRevenue / 1000000).toFixed(1)}M
                </p>
                <p className="text-xs text-green-600">
                  +{stats.revenueGrowth}% dari bulan lalu
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Pending Orders
                </p>
                <p className="text-2xl font-bold">{stats.pendingOrders}</p>
                <p className="text-xs text-yellow-600">Perlu konfirmasi</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Customer Satisfaction
                </p>
                <p className="text-2xl font-bold">
                  {stats.customerSatisfaction}%
                </p>
                <p className="text-xs text-green-600">Sangat Baik</p>
              </div>
              <Star className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="products">Products</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5" />
                  Recent Orders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orderSummaries.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">
                            {order.orderNumber}
                          </span>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                          <Badge className={getPriorityColor(order.priority)}>
                            {order.priority}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.customerName}
                        </p>
                        <p className="text-sm">
                          Rp {order.totalAmount.toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {order.orderDate.toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {order.items} items
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => navigate("/purchase")}
                >
                  View All Orders
                </Button>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Delivery On Time</span>
                      <span>{stats.deliveryOnTime}%</span>
                    </div>
                    <Progress value={stats.deliveryOnTime} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Quality Score</span>
                      <span>{stats.qualityScore}%</span>
                    </div>
                    <Progress value={stats.qualityScore} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Customer Satisfaction</span>
                      <span>{stats.customerSatisfaction}%</span>
                    </div>
                    <Progress
                      value={stats.customerSatisfaction}
                      className="h-2"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Profit Margin</span>
                      <span>{stats.profitMargin}%</span>
                    </div>
                    <Progress value={stats.profitMargin} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Orders Tab */}
        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Purchase Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Order #</th>
                      <th className="text-left p-2">Customer</th>
                      <th className="text-left p-2">Amount</th>
                      <th className="text-left p-2">Status</th>
                      <th className="text-left p-2">Priority</th>
                      <th className="text-left p-2">Expected Delivery</th>
                      <th className="text-left p-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderSummaries.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="p-2 font-medium">{order.orderNumber}</td>
                        <td className="p-2">{order.customerName}</td>
                        <td className="p-2">
                          Rp {order.totalAmount.toLocaleString()}
                        </td>
                        <td className="p-2">
                          <Badge className={getStatusColor(order.status)}>
                            {order.status}
                          </Badge>
                        </td>
                        <td className="p-2">
                          <Badge className={getPriorityColor(order.priority)}>
                            {order.priority}
                          </Badge>
                        </td>
                        <td className="p-2">
                          {order.expectedDelivery.toLocaleDateString()}
                        </td>
                        <td className="p-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Product Inventory
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Product</th>
                      <th className="text-left p-2">Category</th>
                      <th className="text-left p-2">Stock Level</th>
                      <th className="text-left p-2">Unit Price</th>
                      <th className="text-left p-2">Total Sales</th>
                      <th className="text-left p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productSummaries.map((product) => (
                      <tr
                        key={product.id}
                        className="border-b hover:bg-gray-50"
                      >
                        <td className="p-2 font-medium">{product.name}</td>
                        <td className="p-2">{product.category}</td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <span>{product.stockLevel}</span>
                            {product.stockLevel <= product.reorderPoint && (
                              <AlertTriangle className="h-3 w-3 text-red-500" />
                            )}
                          </div>
                        </td>
                        <td className="p-2">
                          Rp {product.unitPrice.toLocaleString()}
                        </td>
                        <td className="p-2">{product.totalSales}</td>
                        <td className="p-2">
                          <Badge
                            variant={
                              product.status === "active"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {product.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Tab */}
        <TabsContent value="financial" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Revenue Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Current Month</span>
                    <span className="font-bold">
                      Rp{" "}
                      {(financialMetrics.revenue.current / 1000000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Previous Month</span>
                    <span>
                      Rp{" "}
                      {(financialMetrics.revenue.previous / 1000000).toFixed(1)}
                      M
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Growth</span>
                    <span className="text-green-600">
                      +{financialMetrics.revenue.growth}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Profit Analysis */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Profit Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Profit</span>
                    <span className="font-bold">
                      Rp {(stats.totalProfit / 1000000).toFixed(1)}M
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Profit Margin</span>
                    <span className="font-bold">{stats.profitMargin}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Average Order Value</span>
                    <span>Rp {stats.averageOrderValue.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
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
              <div className="space-y-3">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 border rounded-lg"
                  >
                    <div
                      className={`mt-1 ${getActivityColor(activity.status)}`}
                    >
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.timestamp.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/purchase")}
            >
              <ShoppingCart className="h-6 w-6" />
              <span>View Orders</span>
            </Button>
            <Button
              variant="outline"
              className="h-20 flex flex-col items-center justify-center gap-2"
              onClick={() => navigate("/products")}
            >
              <Package className="h-6 w-6" />
              <span>Manage Products</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SupplierDashboard;
