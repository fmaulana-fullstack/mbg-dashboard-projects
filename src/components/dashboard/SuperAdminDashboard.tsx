import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Shield,
  Users,
  Building2,
  Package,
  ShoppingCart,
  Truck,
  Factory,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  PieChart,
  Activity,
  Target,
  Award,
  Zap,
  Heart,
  Star,
  Gift,
  Coffee,
  Pizza,
  //   Hamburger,
  Salad,
  Soup,
  Cake,
  IceCream,
  Printer,
  Warehouse,
  Globe,
  MapPin,
  Phone,
  Mail,
  Calendar,
  FileText,
  CreditCard,
  Receipt,
  Banknote,
  Coins,
  PiggyBank,
  Wallet,
  Calculator,
  ChartBar,
  LineChart,
  AreaChart,
  ScatterChart,
  PieChart as PieChartIcon,
  Settings,
  Database,
  Server,
  Network,
  Lock,
  Eye,
  Plus,
  Edit,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  Monitor,
  HardDrive,
  Cpu,
  MemoryStick,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ProgressLoading } from "@/components/ui/loading";

interface SuperAdminStats {
  totalUsers: number;
  activeUsers: number;
  totalEntities: number;
  activeEntities: number;
  totalProducts: number;
  totalOrders: number;
  systemHealth: number;
  activeModules: number;
  totalModules: number;
  databaseSize: number;
  serverUptime: number;
  lastBackup: number;
  securityScore: number;
  performanceScore: number;
  recentLogins: number;
  failedLogins: number;
  systemAlerts: number;
  pendingUpdates: number;
  activeSessions: number;
  totalSessions: number;
}

interface EntitySummary {
  id: string;
  name: string;
  type: string;
  status: "active" | "inactive" | "maintenance";
  users: number;
  products: number;
  orders: number;
  lastActivity: string;
  health: number;
}

interface SystemMetrics {
  performance: { current: number; previous: number; growth: number };
  security: { current: number; previous: number; growth: number };
  uptime: { current: number; previous: number; growth: number };
  storage: { used: number; total: number; percentage: number };
}

interface RecentActivity {
  id: string;
  type: "user" | "entity" | "system" | "security" | "backup";
  action: string;
  description: string;
  timestamp: string;
  severity: "low" | "medium" | "high" | "critical";
  entity?: string;
  user?: string;
}

interface ModuleStatus {
  id: string;
  name: string;
  status: "active" | "inactive" | "maintenance" | "error";
  users: number;
  performance: number;
  lastUpdate: string;
  version: string;
}

const SuperAdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<SuperAdminStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalEntities: 0,
    activeEntities: 0,
    totalProducts: 0,
    totalOrders: 0,
    systemHealth: 0,
    activeModules: 0,
    totalModules: 0,
    databaseSize: 0,
    serverUptime: 0,
    lastBackup: 0,
    securityScore: 0,
    performanceScore: 0,
    recentLogins: 0,
    failedLogins: 0,
    systemAlerts: 0,
    pendingUpdates: 0,
    activeSessions: 0,
    totalSessions: 0,
  });

  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics>({
    performance: { current: 0, previous: 0, growth: 0 },
    security: { current: 0, previous: 0, growth: 0 },
    uptime: { current: 0, previous: 0, growth: 0 },
    storage: { used: 0, total: 0, percentage: 0 },
  });

  const [entitySummaries, setEntitySummaries] = useState<EntitySummary[]>([]);
  const [moduleStatuses, setModuleStatuses] = useState<ModuleStatus[]>([]);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>(
    []
  );

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Simulate API calls for superadmin dashboard data
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Mock data for demonstration
      setStats({
        totalUsers: 156,
        activeUsers: 89,
        totalEntities: 12,
        activeEntities: 11,
        totalProducts: 1247,
        totalOrders: 8923,
        systemHealth: 98,
        activeModules: 8,
        totalModules: 10,
        databaseSize: 2.4,
        serverUptime: 99.7,
        lastBackup: 2,
        securityScore: 95,
        performanceScore: 92,
        recentLogins: 45,
        failedLogins: 3,
        systemAlerts: 2,
        pendingUpdates: 1,
        activeSessions: 67,
        totalSessions: 234,
      });

      setSystemMetrics({
        performance: { current: 92, previous: 89, growth: 3.4 },
        security: { current: 95, previous: 93, growth: 2.2 },
        uptime: { current: 99.7, previous: 99.5, growth: 0.2 },
        storage: { used: 2.4, total: 5.0, percentage: 48 },
      });

      setEntitySummaries([
        {
          id: "1",
          name: "Koperasi Surabaya",
          type: "koperasi",
          status: "active",
          users: 23,
          products: 156,
          orders: 1247,
          lastActivity: "2 minutes ago",
          health: 98,
        },
        {
          id: "2",
          name: "Dapur Surabaya",
          type: "dapur",
          status: "active",
          users: 15,
          products: 89,
          orders: 567,
          lastActivity: "5 minutes ago",
          health: 95,
        },
        {
          id: "3",
          name: "Koperasi Jakarta",
          type: "koperasi",
          status: "active",
          users: 18,
          products: 134,
          orders: 892,
          lastActivity: "1 hour ago",
          health: 92,
        },
        {
          id: "4",
          name: "Dapur Jakarta",
          type: "dapur",
          status: "maintenance",
          users: 12,
          products: 67,
          orders: 234,
          lastActivity: "3 hours ago",
          health: 78,
        },
      ]);

      setModuleStatuses([
        {
          id: "dashboard",
          name: "Dashboard",
          status: "active",
          users: 156,
          performance: 98,
          lastUpdate: "1 hour ago",
          version: "2.1.0",
        },
        {
          id: "purchase",
          name: "Purchase Management",
          status: "active",
          users: 89,
          performance: 95,
          lastUpdate: "2 hours ago",
          version: "2.0.5",
        },
        {
          id: "sales",
          name: "Sales Management",
          status: "active",
          users: 67,
          performance: 92,
          lastUpdate: "3 hours ago",
          version: "2.0.3",
        },
        {
          id: "inventory",
          name: "Inventory Management",
          status: "active",
          users: 78,
          performance: 94,
          lastUpdate: "4 hours ago",
          version: "2.0.7",
        },
        {
          id: "manufacturing",
          name: "Manufacturing",
          status: "maintenance",
          users: 34,
          performance: 85,
          lastUpdate: "1 day ago",
          version: "1.9.8",
        },
      ]);

      setRecentActivities([
        {
          id: "1",
          type: "user",
          action: "User Login",
          description: "New user login from IP 192.168.1.100",
          timestamp: "2 minutes ago",
          severity: "low",
          user: "john.doe@koperasi.com",
        },
        {
          id: "2",
          type: "entity",
          action: "Entity Update",
          description: "Dapur Jakarta status changed to maintenance",
          timestamp: "3 hours ago",
          severity: "medium",
          entity: "Dapur Jakarta",
        },
        {
          id: "3",
          type: "system",
          action: "System Backup",
          description: "Daily backup completed successfully",
          timestamp: "6 hours ago",
          severity: "low",
        },
        {
          id: "4",
          type: "security",
          action: "Failed Login Attempt",
          description: "Multiple failed login attempts detected",
          timestamp: "1 day ago",
          severity: "high",
          user: "unknown@192.168.1.50",
        },
      ]);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "maintenance":
        return "bg-yellow-100 text-yellow-800";
      case "error":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "low":
        return "bg-blue-100 text-blue-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "critical":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // if (loading) {
  //   return (
  //     <div className="pt-12 max-w-lg mx-auto">
  //       <ProgressLoading
  //         progress={50}
  //         message="Loading Super Admin Dashboard..."
  //       />
  //     </div>
  //   );
  // }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            {/* <Shield className="h-8 w-8 text-blue-600" /> */}
            Super Admin Dashboard
          </h1>
          {/* <p className="text-muted-foreground">
            System overview and administration panel
          </p> */}
        </div>
        <div className="flex items-center gap-2">
          {/* <Badge
            variant="outline"
            className="bg-green-50 text-green-700 border-green-200"
          >
            <CheckCircle className="w-3 h-3 mr-1" />
            System Healthy
          </Badge> */}
          <Button variant="outline" size="sm" onClick={loadDashboardData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              {stats.activeUsers} active now
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Entities
            </CardTitle>
            <Building2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeEntities}</div>
            <p className="text-xs text-muted-foreground">
              of {stats.totalEntities} total
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <TrendingUp className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.systemHealth}%</div>
            <p className="text-xs text-muted-foreground">
              Uptime: {stats.serverUptime}%
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Modules
            </CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeModules}</div>
            <p className="text-xs text-muted-foreground">
              of {stats.totalModules} total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-6"
      >
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="entities">Entities</TabsTrigger>
          <TabsTrigger value="modules">Modules</TabsTrigger>
          <TabsTrigger value="system">System</TabsTrigger>
          <TabsTrigger value="activities">Activities</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* System Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  System Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Performance</span>
                    <span className="text-sm text-muted-foreground">
                      {systemMetrics.performance.current}% (+
                      {systemMetrics.performance.growth}%)
                    </span>
                  </div>
                  <Progress
                    value={systemMetrics.performance.current}
                    className="h-2"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Security</span>
                    <span className="text-sm text-muted-foreground">
                      {systemMetrics.security.current}% (+
                      {systemMetrics.security.growth}%)
                    </span>
                  </div>
                  <Progress
                    value={systemMetrics.security.current}
                    className="h-2"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Storage</span>
                    <span className="text-sm text-muted-foreground">
                      {systemMetrics.storage.used}GB /{" "}
                      {systemMetrics.storage.total}GB
                    </span>
                  </div>
                  <Progress
                    value={systemMetrics.storage.percentage}
                    className="h-2"
                  />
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

          {/* Additional Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Database</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.databaseSize}GB</div>
                <p className="text-xs text-muted-foreground">Total size</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  Active Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.activeSessions}</div>
                <p className="text-xs text-muted-foreground">Current users</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">
                  System Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.systemAlerts}</div>
                <p className="text-xs text-muted-foreground">Active alerts</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Entities Tab */}
        <TabsContent value="entities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Entity Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {entitySummaries.map((entity) => (
                  <div
                    key={entity.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{entity.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {entity.type} • {entity.users} users •{" "}
                          {entity.products} products
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Badge className={getStatusColor(entity.status)}>
                        {entity.status}
                      </Badge>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {entity.health}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Health
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Modules Tab */}
        <TabsContent value="modules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Module Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moduleStatuses.map((module) => (
                  <div
                    key={module.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                        <Package className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{module.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          v{module.version} • {module.users} users
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Badge className={getStatusColor(module.status)}>
                        {module.status}
                      </Badge>
                      <div className="text-right">
                        <div className="text-sm font-medium">
                          {module.performance}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Performance
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Settings className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Tab */}
        <TabsContent value="system" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Server Status
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">CPU Usage</span>
                  <span className="text-sm text-muted-foreground">45%</span>
                </div>
                <Progress value={45} className="h-2" />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Memory Usage</span>
                  <span className="text-sm text-muted-foreground">67%</span>
                </div>
                <Progress value={67} className="h-2" />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Disk Usage</span>
                  <span className="text-sm text-muted-foreground">48%</span>
                </div>
                <Progress value={48} className="h-2" />

                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Network</span>
                  <span className="text-sm text-muted-foreground">23%</span>
                </div>
                <Progress value={23} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Security Score</span>
                  <span className="text-sm font-medium text-green-600">
                    {stats.securityScore}%
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Recent Logins</span>
                    <span className="text-green-600">{stats.recentLogins}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Failed Attempts</span>
                    <span className="text-red-600">{stats.failedLogins}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Active Sessions</span>
                    <span>{stats.activeSessions}</span>
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full">
                  <Lock className="w-4 h-4 mr-2" />
                  Security Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Activities Tab */}
        <TabsContent value="activities" className="space-y-6">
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
                    className="flex items-start space-x-4 p-4 border rounded-lg"
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                      <Activity className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{activity.action}</h4>
                        <Badge className={getSeverityColor(activity.severity)}>
                          {activity.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {activity.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                        <span>{activity.timestamp}</span>
                        {activity.entity && (
                          <span>Entity: {activity.entity}</span>
                        )}
                        {activity.user && <span>User: {activity.user}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SuperAdminDashboard;
