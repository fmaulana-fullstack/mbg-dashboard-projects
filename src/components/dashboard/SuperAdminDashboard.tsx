import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { getSuperAdminStats } from "@/services/api";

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
      if (response?.success && response.data) {
        setStats(response.data);
      } else {
        toast({
          title: "Error",
          description: "Failed to load dashboard data",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error loading superadmin dashboard data:", error);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            Super Admin Dashboard
          </h1>
        </div>
      </div>

      {/* Main Stats Cards */}
    

      {/* Entity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Entity Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Koperasi</span>
                </div>
                <span className="text-lg font-bold text-blue-600">
                  {stats.entityBreakdown.koperasi}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Factory className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Dapur</span>
                </div>
                <span className="text-lg font-bold text-green-600">
                  {stats.entityBreakdown.dapur}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Supplier</span>
                </div>
                <span className="text-lg font-bold text-purple-600">
                  {stats.entityBreakdown.supplier}
                </span>
              </div>
              
              <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <span className="text-sm font-medium">Sekolah</span>
                </div>
                <span className="text-lg font-bold text-orange-600">
                  {stats.entityBreakdown.sekolah}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => handleQuickAction("/admin/users")}
            >
              <Users className="mr-2 h-4 w-4" />
              Manage Users
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => handleQuickAction("/admin/entities")}
            >
              <Building2 className="mr-2 h-4 w-4" />
              Manage Entities
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => handleQuickAction("/admin/settings")}
            >
              <Settings className="mr-2 h-4 w-4" />
              System Settings
            </Button>
            <Button
              className="w-full justify-start"
              variant="outline"
              onClick={() => handleQuickAction("/financial")}
            >
              <BarChart3 className="mr-2 h-4 w-4" />
              Financial Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
