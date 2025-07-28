import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  FileText,
  ChefHat,
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Utensils,
  ShoppingCart,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Apple,
  Carrot,
  Beef,
  Fish,
  Milk,
  Coffee,
  Calculator,
  ClipboardList,
  Target,
  Users,
  Clock,
  Scale,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ProgressLoading } from "@/components/ui/loading";

// ============================================================================
// TYPES
// ============================================================================

interface MenuItem {
  id: string;
  name: string;
  category: "karbohidrat" | "protein" | "sayur" | "buah" | "minuman";
  quantity: number;
  unit: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  notes?: string;
}

interface MenuPlan {
  id: string;
  name: string;
  date: string;
  mealType: "sarapan" | "makan-siang" | "makan-malam" | "snack";
  items: MenuItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  servingCount: number;
  status: "draft" | "approved" | "in-production";
  notes?: string;
}

interface Ingredient {
  id: string;
  name: string;
  category: string;
  unit: string;
  unitPrice: number;
  currentStock: number;
  minStock: number;
  supplier: string;
}

interface Recipe {
  id: string;
  name: string;
  description: string;
  category: string;
  ingredients: {
    ingredientId: string;
    quantity: number;
    unit: string;
  }[];
  instructions: string;
  servingSize: number;
  preparationTime: number;
  cookingTime: number;
  difficulty: "mudah" | "sedang" | "sulit";
  nutritionalInfo: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

// ============================================================================
// AHLI GIZI MODULE COMPONENT
// ============================================================================

const AhliGiziModule: React.FC = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [activeTab, setActiveTab] = useState<"menu-planning" | "recipes" | "ingredients" | "nutrition-calc">("menu-planning");
  const [menuPlans, setMenuPlans] = useState<MenuPlan[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [mealTypeFilter, setMealTypeFilter] = useState("all");
  const [isMenuFormOpen, setIsMenuFormOpen] = useState(false);
  const [isRecipeFormOpen, setIsRecipeFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<MenuPlan | null>(null);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [progress, setProgress] = useState(0);

  // ============================================================================
  // HOOKS
  // ============================================================================

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Ahli Gizi");
  const { user } = useAuth();

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    loadData();
  }, []);

  // ============================================================================
  // DATA LOADING
  // ============================================================================

  const loadData = async () => {
    try {
      setLoading(true);
      setProgress(0);

      // Simulate API calls - replace with actual API calls
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock data for menu plans
      const mockMenuPlans: MenuPlan[] = [
        {
          id: "1",
          name: "Menu Hari 1 - Sarapan",
          date: "2024-01-15",
          mealType: "sarapan",
          items: [
            {
              id: "1",
              name: "Nasi Putih",
              category: "karbohidrat",
              quantity: 100,
              unit: "gram",
              calories: 130,
              protein: 2.7,
              carbs: 28,
              fat: 0.3,
            },
            {
              id: "2",
              name: "Telur Ayam",
              category: "protein",
              quantity: 1,
              unit: "butir",
              calories: 70,
              protein: 6,
              carbs: 0.6,
              fat: 5,
            },
            {
              id: "3",
              name: "Sayur Bayam",
              category: "sayur",
              quantity: 50,
              unit: "gram",
              calories: 23,
              protein: 2.9,
              carbs: 3.6,
              fat: 0.4,
            },
            {
              id: "4",
              name: "Jeruk",
              category: "buah",
              quantity: 1,
              unit: "buah",
              calories: 62,
              protein: 1.2,
              carbs: 15.4,
              fat: 0.2,
            },
            {
              id: "5",
              name: "Susu",
              category: "minuman",
              quantity: 200,
              unit: "ml",
              calories: 120,
              protein: 8,
              carbs: 12,
              fat: 5,
            },
          ],
          totalCalories: 405,
          totalProtein: 20.8,
          totalCarbs: 59.6,
          totalFat: 10.9,
          servingCount: 50,
          status: "approved",
        },
        {
          id: "2",
          name: "Menu Hari 1 - Makan Siang",
          date: "2024-01-15",
          mealType: "makan-siang",
          items: [
            {
              id: "6",
              name: "Nasi Putih",
              category: "karbohidrat",
              quantity: 150,
              unit: "gram",
              calories: 195,
              protein: 4,
              carbs: 42,
              fat: 0.4,
            },
            {
              id: "7",
              name: "Ayam Goreng",
              category: "protein",
              quantity: 100,
              unit: "gram",
              calories: 250,
              protein: 25,
              carbs: 0,
              fat: 15,
            },
            {
              id: "8",
              name: "Sayur Kangkung",
              category: "sayur",
              quantity: 75,
              unit: "gram",
              calories: 35,
              protein: 4.3,
              carbs: 5.4,
              fat: 0.6,
            },
          ],
          totalCalories: 480,
          totalProtein: 33.3,
          totalCarbs: 47.4,
          totalFat: 16,
          servingCount: 50,
          status: "draft",
        },
      ];

      // Mock data for recipes
      const mockRecipes: Recipe[] = [
        {
          id: "1",
          name: "Nasi Goreng Spesial",
          description: "Nasi goreng dengan telur, ayam, dan sayuran",
          category: "makanan-utama",
          ingredients: [
            { ingredientId: "1", quantity: 200, unit: "gram" },
            { ingredientId: "2", quantity: 2, unit: "butir" },
            { ingredientId: "3", quantity: 50, unit: "gram" },
          ],
          instructions: "1. Panaskan minyak\n2. Goreng telur\n3. Masukkan nasi\n4. Tambahkan bumbu\n5. Sajikan",
          servingSize: 1,
          preparationTime: 15,
          cookingTime: 10,
          difficulty: "sedang",
          nutritionalInfo: {
            calories: 450,
            protein: 25,
            carbs: 60,
            fat: 15,
          },
        },
      ];

      // Mock data for ingredients
      const mockIngredients: Ingredient[] = [
        {
          id: "1",
          name: "Beras Premium",
          category: "karbohidrat",
          unit: "kg",
          unitPrice: 12000,
          currentStock: 50,
          minStock: 10,
          supplier: "PT Sumber Beras",
        },
        {
          id: "2",
          name: "Telur Ayam",
          category: "protein",
          unit: "butir",
          unitPrice: 2500,
          currentStock: 200,
          minStock: 50,
          supplier: "Toko Telur Segar",
        },
        {
          id: "3",
          name: "Ayam Potong",
          category: "protein",
          unit: "kg",
          unitPrice: 35000,
          currentStock: 25,
          minStock: 5,
          supplier: "PT Sumber Ayam",
        },
        {
          id: "4",
          name: "Sayur Bayam",
          category: "sayur",
          unit: "kg",
          unitPrice: 8000,
          currentStock: 15,
          minStock: 3,
          supplier: "Toko Sayur Segar",
        },
        {
          id: "5",
          name: "Jeruk",
          category: "buah",
          unit: "kg",
          unitPrice: 15000,
          currentStock: 20,
          minStock: 5,
          supplier: "Toko Buah Segar",
        },
        {
          id: "6",
          name: "Susu UHT",
          category: "minuman",
          unit: "liter",
          unitPrice: 18000,
          currentStock: 30,
          minStock: 10,
          supplier: "PT Susu Segar",
        },
      ];

      setMenuPlans(mockMenuPlans);
      setRecipes(mockRecipes);
      setIngredients(mockIngredients);
      setProgress(100);
      setError(null);

    } catch (err: any) {
      setError(err.message || "Failed to load data");
      toast({
        title: "Error",
        description: err.message || "Failed to load data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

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
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-yellow-100 text-yellow-800";
      case "in-production":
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

  const calculateTotalNutrition = (items: MenuItem[]) => {
    return items.reduce(
      (acc, item) => ({
        calories: acc.calories + (item.calories || 0),
        protein: acc.protein + (item.protein || 0),
        carbs: acc.carbs + (item.carbs || 0),
        fat: acc.fat + (item.fat || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  };

  const generatePurchaseRequest = (menuPlan: MenuPlan) => {
    // Calculate required ingredients based on menu items and serving count
    const ingredientRequirements = new Map<string, { quantity: number; unit: string; name: string }>();

    menuPlan.items.forEach(item => {
      const key = item.name;
      const current = ingredientRequirements.get(key) || { quantity: 0, unit: item.unit, name: item.name };
      current.quantity += item.quantity * menuPlan.servingCount;
      ingredientRequirements.set(key, current);
    });

    // Convert to purchase request format
    const prItems = Array.from(ingredientRequirements.values()).map(item => ({
      name: item.name,
      quantity: Math.ceil(item.quantity),
      unit: item.unit,
      notes: `Generated from menu: ${menuPlan.name}`,
    }));

    console.log("Generated PR items:", prItems);
    toast({
      title: "Purchase Request Generated",
      description: `Generated ${prItems.length} items for menu: ${menuPlan.name}`,
    });

    // Here you would typically call the API to create the PR
    // createPurchaseRequest({
    //   items: prItems,
    //   menuPlanId: menuPlan.id,
    //   entityId: user?.entityId,
    //   entityType: user?.entityType,
    // });
  };

  // ============================================================================
  // FILTERED DATA
  // ============================================================================

  const filteredMenuPlans = menuPlans.filter((plan) => {
    const matchesSearch = plan.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = !dateFilter || plan.date === dateFilter;
    const matchesMealType = mealTypeFilter === "all" || plan.mealType === mealTypeFilter;
    return matchesSearch && matchesDate && matchesMealType;
  });

  const lowStockIngredients = ingredients.filter(ing => ing.currentStock <= ing.minStock);

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return <ProgressLoading progress={progress} message="Loading Ahli Gizi data..." />;
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="text-center py-8">
          <CardContent>
            <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Error loading data</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadData}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <ChefHat className="h-8 w-8 text-primary" />
            Ahli Gizi Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manajemen menu, resep, dan perencanaan nutrisi untuk {user?.entityName || "Dapur"}
          </p>
        </div>
        <Button onClick={loadData}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Menu Plans</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{menuPlans.length}</div>
            <p className="text-xs text-muted-foreground">
              {menuPlans.filter(p => p.status === "approved").length} approved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recipes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recipes.length}</div>
            <p className="text-xs text-muted-foreground">
              Available recipes
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingredients</CardTitle>
            <Utensils className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ingredients.length}</div>
            <p className="text-xs text-muted-foreground">
              {lowStockIngredients.length} low stock
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Serving</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {menuPlans.reduce((sum, plan) => sum + plan.servingCount, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Planned servings
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="menu-planning" className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Menu Planning</span>
          </TabsTrigger>
          <TabsTrigger value="recipes" className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <span>Recipes</span>
          </TabsTrigger>
          <TabsTrigger value="ingredients" className="flex items-center space-x-2">
            <Utensils className="h-4 w-4" />
            <span>Ingredients</span>
          </TabsTrigger>
          <TabsTrigger value="nutrition-calc" className="flex items-center space-x-2">
            <Calculator className="h-4 w-4" />
            <span>Nutrition Calc</span>
          </TabsTrigger>
        </TabsList>

        {/* Menu Planning Tab */}
        <TabsContent value="menu-planning" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Input
                placeholder="Search menu plans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-40"
              />
              <Select value={mealTypeFilter} onValueChange={setMealTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Meal Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="sarapan">Sarapan</SelectItem>
                  <SelectItem value="makan-siang">Makan Siang</SelectItem>
                  <SelectItem value="makan-malam">Makan Malam</SelectItem>
                  <SelectItem value="snack">Snack</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={() => setIsMenuFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Menu Plan
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredMenuPlans.map((menuPlan) => (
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
                    {/* Menu Items */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Menu Items:</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {menuPlan.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div className="flex items-center gap-2">
                              {getCategoryIcon(item.category)}
                              <span className="text-sm font-medium">{item.name}</span>
                              <Badge className={`text-xs ${getCategoryColor(item.category)}`}>
                                {item.category}
                              </Badge>
                            </div>
                            <span className="text-sm">
                              {item.quantity} {item.unit}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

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
                        onClick={() => generatePurchaseRequest(menuPlan)}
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

        {/* Recipes Tab */}
        <TabsContent value="recipes" className="space-y-4">
          <div className="flex justify-between items-center">
            <Input
              placeholder="Search recipes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
            <Button onClick={() => setIsRecipeFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Create Recipe
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{recipe.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{recipe.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Badge variant="outline">{recipe.category}</Badge>
                      <Badge variant="outline">{recipe.difficulty}</Badge>
                      <Badge variant="outline">{recipe.servingSize} serving</Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Prep Time:</span>
                        <div className="font-medium">{recipe.preparationTime} min</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Cook Time:</span>
                        <div className="font-medium">{recipe.cookingTime} min</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div className="text-center p-2 bg-blue-50 rounded">
                        <div className="font-medium">{recipe.nutritionalInfo.calories}</div>
                        <div className="text-muted-foreground">Calories</div>
                      </div>
                      <div className="text-center p-2 bg-green-50 rounded">
                        <div className="font-medium">{recipe.nutritionalInfo.protein}g</div>
                        <div className="text-muted-foreground">Protein</div>
                      </div>
                      <div className="text-center p-2 bg-yellow-50 rounded">
                        <div className="font-medium">{recipe.nutritionalInfo.carbs}g</div>
                        <div className="text-muted-foreground">Carbs</div>
                      </div>
                      <div className="text-center p-2 bg-red-50 rounded">
                        <div className="font-medium">{recipe.nutritionalInfo.fat}g</div>
                        <div className="text-muted-foreground">Fat</div>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="mr-1 h-3 w-3" />
                        View
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="mr-1 h-3 w-3" />
                        Edit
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
            <Input
              placeholder="Search ingredients..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-64"
            />
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Ingredient
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {ingredients.map((ingredient) => (
              <Card key={ingredient.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{ingredient.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{ingredient.category}</p>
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
                      <Button size="sm" variant="outline">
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

        {/* Nutrition Calculator Tab */}
        <TabsContent value="nutrition-calc" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Nutrition Calculator
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Calculate nutritional values for custom menu combinations
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Select Ingredients</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose ingredient" />
                      </SelectTrigger>
                      <SelectContent>
                        {ingredients.map((ingredient) => (
                          <SelectItem key={ingredient.id} value={ingredient.id}>
                            {ingredient.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Quantity</Label>
                    <Input type="number" placeholder="Enter quantity" />
                  </div>
                </div>
                
                <Button>
                  <Calculator className="mr-2 h-4 w-4" />
                  Calculate Nutrition
                </Button>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">Nutritional Summary</h4>
                  <div className="grid grid-cols-4 gap-2 text-sm">
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <div className="font-medium">0</div>
                      <div className="text-muted-foreground">Calories</div>
                    </div>
                    <div className="text-center p-2 bg-green-50 rounded">
                      <div className="font-medium">0g</div>
                      <div className="text-muted-foreground">Protein</div>
                    </div>
                    <div className="text-center p-2 bg-yellow-50 rounded">
                      <div className="font-medium">0g</div>
                      <div className="text-muted-foreground">Carbs</div>
                    </div>
                    <div className="text-center p-2 bg-red-50 rounded">
                      <div className="font-medium">0g</div>
                      <div className="text-muted-foreground">Fat</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Menu Plan Form Dialog */}
      <Dialog open={isMenuFormOpen} onOpenChange={setIsMenuFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Menu Plan</DialogTitle>
            <DialogDescription>
              Create a new menu plan with nutritional information
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Menu Name</Label>
                <Input placeholder="e.g., Menu Hari 1 - Sarapan" />
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Meal Type</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select meal type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sarapan">Sarapan</SelectItem>
                    <SelectItem value="makan-siang">Makan Siang</SelectItem>
                    <SelectItem value="makan-malam">Makan Malam</SelectItem>
                    <SelectItem value="snack">Snack</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Serving Count</Label>
                <Input type="number" placeholder="Number of servings" />
              </div>
            </div>

            <div>
              <Label>Notes</Label>
              <Textarea placeholder="Additional notes about the menu plan" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsMenuFormOpen(false)}>
              Cancel
            </Button>
            <Button>Create Menu Plan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Recipe Form Dialog */}
      <Dialog open={isRecipeFormOpen} onOpenChange={setIsRecipeFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Recipe</DialogTitle>
            <DialogDescription>
              Create a new recipe with ingredients and instructions
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Recipe Name</Label>
                <Input placeholder="e.g., Nasi Goreng Spesial" />
              </div>
              <div>
                <Label>Category</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="makanan-utama">Makanan Utama</SelectItem>
                    <SelectItem value="makanan-ringan">Makanan Ringan</SelectItem>
                    <SelectItem value="minuman">Minuman</SelectItem>
                    <SelectItem value="dessert">Dessert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Description</Label>
              <Textarea placeholder="Describe the recipe" />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Serving Size</Label>
                <Input type="number" placeholder="Number of servings" />
              </div>
              <div>
                <Label>Prep Time (min)</Label>
                <Input type="number" placeholder="Preparation time" />
              </div>
              <div>
                <Label>Cook Time (min)</Label>
                <Input type="number" placeholder="Cooking time" />
              </div>
            </div>

            <div>
              <Label>Difficulty</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select difficulty" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mudah">Mudah</SelectItem>
                  <SelectItem value="sedang">Sedang</SelectItem>
                  <SelectItem value="sulit">Sulit</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Instructions</Label>
              <Textarea placeholder="Step-by-step cooking instructions" />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRecipeFormOpen(false)}>
              Cancel
            </Button>
            <Button>Create Recipe</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AhliGiziModule; 