import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { Dapur } from "@/lib/entities";

// Mock data - in real app, this would come from API
const mockDapurData = {
  name: "Dapur Pusat Jakarta",
  code: "DPR001",
  capacity: 1000,
  operationalHours: "06:00-18:00",
  currentProduction: 150,
  pendingRequests: 8,
  lowStockItems: 5,
  todayDeliveries: 12,
  recentActivities: [
    {
      id: 1,
      type: "production",
      message: "Produksi nasi gudeg 100 porsi selesai",
      time: "2 jam yang lalu",
      status: "completed",
    },
    {
      id: 2,
      type: "purchase",
      message: "PR-2024-045 untuk beras 50kg diajukan",
      time: "4 jam yang lalu",
      status: "pending",
    },
    {
      id: 3,
      type: "delivery",
      message: "Ompreng #001 dipinjam ke SD Negeri 2",
      time: "6 jam yang lalu",
      status: "completed",
    },
    {
      id: 4,
      type: "stock",
      message: "Stock daging ayam hampir habis",
      time: "8 jam yang lalu",
      status: "warning",
    },
  ],
};

const DapurModule = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [editingDapur, setEditingDapur] = useState<Dapur | null>(null);
  const { withModuleLoading } = useModuleLoading("Dapur Management");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        await withModuleLoading(async () => {
          setError(null);
          // Simulate data loading for mock data
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          }, "Loading dapur data...");
      } catch (err) {
        console.error('DapurModule: Error loading data:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to load dapur data';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, []);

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
      case "warning":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Dapur Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TableSkeleton rows={5} columns={4} />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="text-center py-8">
        <CardContent>
          <ChefHat className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            Error loading dapur data
          </h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => setLoading(false)} variant="outline">
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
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
            Selamat datang di dashboard operasional dapur {mockDapurData.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-sm">
            {mockDapurData.code}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Kapasitas: {mockDapurData.capacity} porsi/hari
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Produksi Hari Ini
            </CardTitle>
            <Factory className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockDapurData.currentProduction}
            </div>
            <p className="text-xs text-muted-foreground">
              dari {mockDapurData.capacity} kapasitas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">PR Pending</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockDapurData.pendingRequests}
            </div>
            <p className="text-xs text-muted-foreground">
              menunggu persetujuan
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Stock Menipis</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {mockDapurData.lowStockItems}
            </div>
            <p className="text-xs text-muted-foreground">perlu restock</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pengiriman Hari Ini
            </CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {mockDapurData.todayDeliveries}
            </div>
            <p className="text-xs text-muted-foreground">ompreng keluar</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="activities">Aktivitas Terbaru</TabsTrigger>
          <TabsTrigger value="quick-actions">Aksi Cepat</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Production Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Factory className="h-5 w-5" />
                  Status Produksi
                </CardTitle>
                <CardDescription>Progress produksi hari ini</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Target Produksi</span>
                  <span className="text-sm text-muted-foreground">
                    {mockDapurData.capacity} porsi
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Sudah Diproduksi</span>
                  <span className="text-sm text-green-600 font-medium">
                    {mockDapurData.currentProduction} porsi
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${
                        (mockDapurData.currentProduction /
                          mockDapurData.capacity) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>100%</span>
                </div>
              </CardContent>
            </Card>

            {/* Operational Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Jam Operasional
                </CardTitle>
                <CardDescription>Jadwal operasional dapur</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="font-medium">Operasional</span>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {mockDapurData.operationalHours}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>• Persiapan: 05:00 - 06:00</p>
                    <p>• Produksi: 06:00 - 16:00</p>
                    <p>• Pengiriman: 07:00 - 18:00</p>
                    <p>• Bersih-bersih: 16:00 - 17:00</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Aktivitas Terbaru</CardTitle>
              <CardDescription>
                Timeline aktivitas dapur hari ini
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockDapurData.recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-3 p-3 rounded-lg border"
                  >
                    <div className="mt-1">{getStatusIcon(activity.status)}</div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.message}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                    <Badge
                      className={`text-xs ${getStatusColor(activity.status)}`}
                    >
                      {activity.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quick-actions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Aksi Cepat</CardTitle>
              <CardDescription>
                Akses cepat ke fungsi-fungsi utama dapur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/purchase")}
                >
                  <ShoppingCart className="h-6 w-6" />
                  <span>Buat Purchase Request</span>
                </Button>

                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/manufacturing")}
                >
                  <Factory className="h-6 w-6" />
                  <span>Mulai Produksi</span>
                </Button>

                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/inventory")}
                >
                  <Package className="h-6 w-6" />
                  <span>Cek Inventory</span>
                </Button>

                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/sales")}
                >
                  <Truck className="h-6 w-6" />
                  <span>Kelola Pengiriman</span>
                </Button>

                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/products")}
                >
                  <Package className="h-6 w-6" />
                  <span>Kelola Produk</span>
                </Button>

                <Button
                  className="h-24 flex flex-col items-center justify-center gap-2"
                  onClick={() => handleQuickAction("/assets")}
                >
                  <Truck className="h-6 w-6" />
                  <span>Kelola Ompreng</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// ============================================================================
// EXPORT WITH ERROR BOUNDARY
// ============================================================================

export default function DapurModuleWithErrorBoundary() {
  return (
    <ErrorBoundary>
      <DapurModule />
    </ErrorBoundary>
  );
}
