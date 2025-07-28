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
  Edit,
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
  Apple,
  Carrot,
  Beef,
  Fish,
  Milk,
  Calculator,
  ClipboardList,
  Scale,
  BookOpen,
  ChefHat as ChefHatIcon2,
  FileText,
  Calculator as CalculatorIcon,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { ProgressLoading } from "@/components/ui/loading";

interface AhliGiziStats {
  totalMenuPlans: number;
  activeMenuPlans: number;
  totalRecipes: number;
  totalIngredients: number;
  lowStockIngredients: number;
  pendingPurchaseRequests: number;
  approvedMenuPlans: number;
  totalServingCount: number;
  averageNutritionalScore: number;
  menuComplianceRate: number;
  recipeUtilizationRate: number;
  ingredientEfficiency: number;
}

interface MenuPlan {
  id: string;
  name: string;
  date: string;
  mealType: "sarapan" | "makan-siang" | "makan-malam" | "snack";
  status: "draft" | "approved" | "in-production" | "completed";
  servingCount: number;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  complianceScore: number;
  notes?: string;
}

interface Recipe {
  id: string;
  name: string;
  category: string;
  difficulty: "mudah" | "sedang" | "sulit";
  servingSize: number;
  preparationTime: number;
  cookingTime: number;
  utilizationCount: number;
  nutritionalScore: number;
  isActive: boolean;
}

interface Ingredient {
  id: string;
  name: string;
  category: "karbohidrat" | "protein" | "sayur" | "buah" | "minuman" | "bumbu";
  currentStock: number;
  minStock: number;
  unit: string;
  unitPrice: number;
  supplier: string;
  lastUpdated: string;
  urgency: "low" | "medium" | "high" | "critical";
}

interface RecentActivity {
  id: string;
  type: "menu-created" | "recipe-added" | "ingredient-low" | "pr-generated" | "nutrition-calculated";
  message: string;
  time: string;
  status: "completed" | "pending" | "warning" | "error";
  priority: "low" | "medium" | "high";
}

interface QuickMetric {
  title: string;
  value: string | number;
  change: number;
  icon: React.ReactNode;
  color: string;
}

const AhliGiziDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState<AhliGiziStats>({
    totalMenuPlans: 0,
    activeMenuPlans: 0,
    totalRecipes: 0,
    totalIngredients: 0,
    lowStockIngredients: 0,
    pendingPurchaseRequests: 0,
    approvedMenuPlans: 0,
    totalServingCount: 0,
    averageNutritionalScore: 0,
    menuComplianceRate: 0,
    recipeUtilizationRate: 0,
    ingredientEfficiency: 0,
  });

  const [menuPlans, setMenuPlans] = useState<MenuPlan[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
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
      const mockStats: AhliGiziStats = {
        totalMenuPlans: 45,
        activeMenuPlans: 12,
        totalRecipes: 28,
        totalIngredients: 156,
        lowStockIngredients: 8,
        pendingPurchaseRequests: 5,
        approvedMenuPlans: 38,
        totalServingCount: 2500,
        averageNutritionalScore: 87,
        menuComplianceRate: 92,
        recipeUtilizationRate: 78,
        ingredientEfficiency: 85,
      };

      setStats(mockStats);

      const mockMenuPlans: MenuPlan[] = [
        {
          id: "1",
          name: "Menu Hari 1 - Sarapan",
          date: "2024-01-15",
          mealType: "sarapan",
          status: "approved",
          servingCount: 50,
          totalCalories: 405,
          totalProtein: 20.8,
          totalCarbs: 59.6,
          totalFat: 10.9,
          complianceScore: 95,
        },
        {
          id: "2",
          name: "Menu Hari 1 - Makan Siang",
          date: "2024-01-15",
          mealType: "makan-siang",
          status: "draft",
          servingCount: 50,
          totalCalories: 480,
          totalProtein: 33.3,
          totalCarbs: 47.4,
          totalFat: 16,
          complianceScore: 88,
        },
        {
          id: "3",
          name: "Menu Hari 2 - Sarapan",
          date: "2024-01-16",
          mealType: "sarapan",
          status: "in-production",
          servingCount: 45,
          totalCalories: 420,
          totalProtein: 22.5,
          totalCarbs: 55.2,
          totalFat: 12.1,
          complianceScore: 92,
        },
      ];

      const mockRecipes: Recipe[] = [
        {
          id: "1",
          name: "Nasi Goreng Spesial",
          category: "makanan-utama",
          difficulty: "sedang",
          servingSize: 1,
          preparationTime: 15,
          cookingTime: 10,
          utilizationCount: 25,
          nutritionalScore: 85,
          isActive: true,
        },
        {
          id: "2",
          name: "Sayur Lodeh",
          category: "sayur",
          difficulty: "mudah",
          servingSize: 4,
          preparationTime: 20,
          cookingTime: 30,
          utilizationCount: 18,
          nutritionalScore: 92,
          isActive: true,
        },
        {
          id: "3",
          name: "Ayam Goreng Crispy",
          category: "protein",
          difficulty: "sedang",
          servingSize: 2,
          preparationTime: 25,
          cookingTime: 15,
          utilizationCount: 32,
          nutritionalScore: 78,
          isActive: true,
        },
      ];

      const mockIngredients: Ingredient[] = [
        {
          id: "1",
          name: "Beras Premium",
          category: "karbohidrat",
          currentStock: 50,
          minStock: 10,
          unit: "kg",
          unitPrice: 12000,
          supplier: "PT Sumber Beras",
          lastUpdated: "2 jam yang lalu",
          urgency: "low",
        },
        {
          id: "2",
          name: "Telur Ayam",
          category: "protein",
          currentStock: 45,
          minStock: 50,
          unit: "butir",
          unitPrice: 2500,
          supplier: "Toko Telur Segar",
          lastUpdated: "1 jam yang lalu",
          urgency: "medium",
        },
        {
          id: "3",
          name: "Ayam Potong",
          category: "protein",
          currentStock: 3,
          minStock: 5,
          unit: "kg",
          unitPrice: 35000,
          supplier: "PT Sumber Ayam",
          lastUpdated: "30 menit yang lalu",
          urgency: "critical",
        },
        {
          id: "4",
          name: "Sayur Bayam",
          category: "sayur",
          currentStock: 8,
          minStock: 3,
          unit: "kg",
          unitPrice: 8000,
          supplier: "Toko Sayur Segar",
          lastUpdated: "3 jam yang lalu",
          urgency: "low",
        },
        {
          id: "5",
          name: "Jeruk",
          category: "buah",
          currentStock: 2,
          minStock: 5,
          unit: "kg",
          unitPrice: 15000,
          supplier: "Toko Buah Segar",
          lastUpdated: "4 jam yang lalu",
          urgency: "high",
        },
      ];

      const mockRecentActivities: RecentActivity[] = [
        {
          id: "1",
          type: "menu-created",
          message: "Menu Hari 1 - Sarapan berhasil dibuat",
          time: "2 jam yang lalu",
          status: "completed",
          priority: "high",
        },
        {
          id: "2",
          type: "ingredient-low",
          message: "Stock ayam potong hampir habis (3kg tersisa)",
          time: "4 jam yang lalu",
          status: "warning",
          priority: "high",
        },
        {
          id: "3",
          type: "pr-generated",
          message: "Purchase Request untuk jeruk 10kg diajukan",
          time: "6 jam yang lalu",
          status: "pending",
          priority: "medium",
        },
        {
          id: "4",
          type: "recipe-added",
          message: "Resep 'Sayur Lodeh' ditambahkan ke database",
          time: "8 jam yang lalu",
          status: "completed",
          priority: "low",
        },
        {
          id: "5",
          type: "nutrition-calculated",
          message: "Perhitungan nutrisi untuk Menu Hari 2 selesai",
          time: "10 jam yang lalu",
          status: "completed",
          priority: "medium",
        },
      ];

      setMenuPlans(mockMenuPlans);
      setRecipes(mockRecipes);
      setIngredients(mockIngredients);
      setRecentActivities(mockRecentActivities);

      // Set quick metrics
      setQuickMetrics([
        {
          title: "Menu Plans",
          value: mockStats.totalMenuPlans,
          change: 12.5,
          icon: <Calendar className="h-4 w-4" />,
          color: "text-blue-600",
        },
        {
          title: "Active Recipes",
          value: mockStats.totalRecipes,
          change: 8.2,
          icon: <FileText className="h-4 w-4" />,
          color: "text-green-600",
        },
        {
          title: "Low Stock Alert",
          value: mockStats.lowStockIngredients,
          change: -2,
          icon: <AlertTriangle className="h-4 w-4" />,
          color: "text-red-600",
        },
        {
          title: "Nutrition Score",
          value: `${mockStats.averageNutritionalScore}%`,
          change: 3.1,
          icon: <CalculatorIcon className="h-4 w-4" />,
          color: "text-purple-600",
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "karbohidrat":
        return <Scale className="h-4 w-4" />;
      case "protein":
        return <Beef className="h-4 w-4" />;
      case "sayur":
        return <Carrot className="h-4 w-4" />;
      case "buah":
        return <Apple className="h-4 w-4" />;
      case "minuman":
        return <Coffee className="h-4 w-4" />;
      case "bumbu":
        return <Utensils className="h-4 w-4" />;
      default:
        return <Utensils className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "karbohidrat":
        return "bg-yellow-100 text-yellow-800";
      case "protein":
        return "bg-red-100 text-red-800";
      case "sayur":
        return "bg-green-100 text-green-800";
      case "buah":
        return "bg-orange-100 text-orange-800";
      case "minuman":
        return "bg-blue-100 text-blue-800";
      case "bumbu":
        return "bg-purple-100 text-purple-800";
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
            <ChefHatIcon2 className="h-8 w-8 text-primary" />
            Ahli Gizi Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Manajemen menu, nutrisi, dan perencanaan makanan untuk {user?.entityName || "Dapur"}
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
            {user?.entityId || "AHG001"}
          </Badge>
          <Badge variant="outline" className="text-sm">
            Nutritionist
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

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-green-600 font-medium">
              Menu Compliance Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">
              {stats.menuComplianceRate}%
            </div>
            <p className="text-xs text-green-600">
              Kepatuhan standar nutrisi
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-blue-600 font-medium">
              Recipe Utilization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">
              {stats.recipeUtilizationRate}%
            </div>
            <p className="text-xs text-blue-600">
              Tingkat penggunaan resep
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-purple-600 font-medium">
              Ingredient Efficiency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">
              {stats.ingredientEfficiency}%
            </div>
            <p className="text-xs text-purple-600">
              Efisiensi penggunaan bahan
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
          <TabsTrigger value="menu-planning">Menu Planning</TabsTrigger>
          <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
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
                            {activity.type.replace("-", " ")}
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

            {/* Menu Plans Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Menu Plans Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {menuPlans.slice(0, 4).map((plan) => (
                    <div
                      key={plan.id}
                      className="border rounded-lg p-3 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-sm">{plan.name}</h3>
                          <p className="text-xs text-muted-foreground">
                            {new Date(plan.date).toLocaleDateString("id-ID")} - {plan.mealType}
                          </p>
                        </div>
                        <Badge className={getStatusColor(plan.status)}>
                          {plan.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-muted-foreground">Serving:</span>
                          <div className="font-medium">{plan.servingCount}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Calories:</span>
                          <div className="font-medium">{plan.totalCalories}</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Protein:</span>
                          <div className="font-medium">{plan.totalProtein}g</div>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Compliance:</span>
                          <div className="font-medium">{plan.complianceScore}%</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Menu Planning Tab */}
        <TabsContent value="menu-planning" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Menu Planning</h3>
            <Button onClick={() => handleQuickAction("/manufacturing")}>
              <Plus className="mr-2 h-4 w-4" />
              Create Menu Plan
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {menuPlans.map((menuPlan) => (
              <Card key={menuPlan.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{menuPlan.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {new Date(menuPlan.date).toLocaleDateString("id-ID")} - {menuPlan.mealType}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={getStatusColor(menuPlan.status)}>
                        {menuPlan.status}
                      </Badge>
                      <Badge variant="outline">
                        {menuPlan.servingCount} servings
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Nutrition Summary */}
                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-medium">{menuPlan.totalCalories}</div>
                        <div className="text-muted-foreground">Calories</div>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-medium">{menuPlan.totalProtein}g</div>
                        <div className="text-muted-foreground">Protein</div>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <div className="font-medium">{menuPlan.totalCarbs}g</div>
                        <div className="text-muted-foreground">Carbs</div>
                      </div>
                      <div className="text-center p-2 bg-red-50 rounded">
                        <div className="font-medium">{menuPlan.totalFat}g</div>
                        <div className="text-muted-foreground">Fat</div>
                      </div>
                    </div>

                    {/* Compliance Score */}
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Compliance Score</span>
                        <span>{menuPlan.complianceScore}%</span>
                      </div>
                      <Progress value={menuPlan.complianceScore} className="h-2" />
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline">
                        <Eye className="mr-1 h-3 w-3" />
                        View
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        onClick={() => handleQuickAction("/purchase")}
                        disabled={menuPlan.status !== "approved"}
                      >
                        <ShoppingCart className="mr-1 h-3 w-3" />
                        Generate PR
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Ingredients Tab */}
        <TabsContent value="ingredients" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Ingredients Management</h3>
            <Button onClick={() => handleQuickAction("/products")}>
              <Plus className="mr-2 h-4 w-4" />
              Add Ingredient
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {ingredients.map((ingredient) => (
              <Card key={ingredient.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(ingredient.category)}
                      <div>
                        <CardTitle className="text-lg">{ingredient.name}</CardTitle>
                        <Badge className={`text-xs ${getCategoryColor(ingredient.category)}`}>
                          {ingredient.category}
                        </Badge>
                      </div>
                    </div>
                    <Badge 
                      variant={ingredient.currentStock <= ingredient.minStock ? "destructive" : "default"}
                    >
                      {ingredient.currentStock} {ingredient.unit}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Unit Price:</span>
                      <span className="font-medium">{formatCurrency(ingredient.unitPrice)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Min Stock:</span>
                      <span className="font-medium">{ingredient.minStock} {ingredient.unit}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Supplier:</span>
                      <span className="font-medium">{ingredient.supplier}</span>
                    </div>
                    
                    {ingredient.currentStock <= ingredient.minStock && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                        <p className="text-xs text-red-600 font-medium">Low Stock Alert!</p>
                        <p className="text-xs text-red-600">
                          Current: {ingredient.currentStock} | Min: {ingredient.minStock}
                        </p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline">
                        <Edit className="mr-1 h-3 w-3" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleQuickAction("/purchase")}
                      >
                        <ShoppingCart className="mr-1 h-3 w-3" />
                        Order
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Quick Actions Tab */}
        <TabsContent value="quickactions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/manufacturing")}
            >
              <CardContent className="p-6 text-center">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                <h3 className="font-semibold">Create Menu Plan</h3>
                <p className="text-sm text-muted-foreground">
                  Plan daily/weekly menus
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/manufacturing")}
            >
              <CardContent className="p-6 text-center">
                <FileText className="h-8 w-8 mx-auto mb-2 text-green-600" />
                <h3 className="font-semibold">Manage Recipes</h3>
                <p className="text-sm text-muted-foreground">
                  Create and edit recipes
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/purchase")}
            >
              <CardContent className="p-6 text-center">
                <ShoppingCart className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                <h3 className="font-semibold">Create Purchase Request</h3>
                <p className="text-sm text-muted-foreground">
                  Request ingredients
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/products")}
            >
              <CardContent className="p-6 text-center">
                <Package className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                <h3 className="font-semibold">Manage Ingredients</h3>
                <p className="text-sm text-muted-foreground">
                  Add/edit ingredients
                </p>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleQuickAction("/reports")}
            >
              <CardContent className="p-6 text-center">
                <BarChart3 className="h-8 w-8 mx-auto mb-2 text-indigo-600" />
                <h3 className="font-semibold">Nutrition Reports</h3>
                <p className="text-sm text-muted-foreground">
                  View nutrition analytics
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

export default AhliGiziDashboard; 