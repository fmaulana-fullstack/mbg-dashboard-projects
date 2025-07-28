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
} from "lucide-react";
import {
  getRecipes,
  getMenuPlans,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  createMenuPlan,
  updateMenuPlan,
  deleteMenuPlan,
  generatePurchaseRequest,
  getRecipeCategories,
  getPlanTypes,
  getMealTypes,
  Recipe,
  MenuPlan,
  RecipeFormData,
  MenuPlanFormData,
  CategoryOption,
} from "@/services/manufacturingService";
import { getProducts } from "@/services/productService";
import { Product } from "@/lib/db";
import { useModuleLoading } from "@/hooks/useNavigationLoading";
import { TableSkeleton } from "@/components/ui/loading";
import { ProgressLoading } from "@/components/ui/loading";
import { useAuth } from "@/contexts/AuthContext";

// ============================================================================
// MANUFACTURING MODULE COMPONENT
// ============================================================================

const ManufacturingModule = () => {
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================

  const [activeTab, setActiveTab] = useState<"recipes" | "menu-plans">("recipes");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [menuPlans, setMenuPlans] = useState<MenuPlan[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [planTypes, setPlanTypes] = useState<CategoryOption[]>([]);
  const [mealTypes, setMealTypes] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formType, setFormType] = useState<"recipe" | "menu-plan">("recipe");
  const [editingItem, setEditingItem] = useState<Recipe | MenuPlan | null>(null);
  const [progress, setProgress] = useState(0);

  // ============================================================================
  // HOOKS
  // ============================================================================

  const { toast } = useToast();
  const { withModuleLoading } = useModuleLoading("Manufacturing");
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

      // Load recipes
      const recipesData = await getRecipes();
      setRecipes(recipesData);
      setProgress(30);

      // Load menu plans
      const menuPlansData = await getMenuPlans();
      setMenuPlans(menuPlansData);
      setProgress(60);

      // Load products
      const productsData = await getProducts();
      setProducts(productsData);
      setProgress(80);

      // Load categories and types
      const [categoriesData, planTypesData, mealTypesData] = await Promise.all([
        getRecipeCategories(),
        getPlanTypes(),
        getMealTypes(),
      ]);
      setCategories(categoriesData);
      setPlanTypes(planTypesData);
      setMealTypes(mealTypesData);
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
  // RECIPE MANAGEMENT
  // ============================================================================

  const handleCreateRecipe = async (data: RecipeFormData) => {
    try {
      const newRecipe = await createRecipe(data);
      setRecipes((prev) => [newRecipe, ...prev]);
      setIsFormOpen(false);
      setEditingItem(null);
      toast({
        title: "Success",
        description: "Recipe created successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to create recipe",
        variant: "destructive",
      });
    }
  };

  const handleUpdateRecipe = async (id: string, data: Partial<RecipeFormData>) => {
    try {
      const updatedRecipe = await updateRecipe(id, data);
      setRecipes((prev) =>
        (prev || []).map((recipe) => (recipe._id === id ? updatedRecipe : recipe))
      );
      setIsFormOpen(false);
      setEditingItem(null);
      toast({
        title: "Success",
        description: "Recipe updated successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update recipe",
        variant: "destructive",
      });
    }
  };

  const handleDeleteRecipe = async (id: string) => {
    try {
      await deleteRecipe(id);
      setRecipes((prev) => (prev || []).filter((recipe) => recipe._id !== id));
      toast({
        title: "Success",
        description: "Recipe deleted successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to delete recipe",
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // MENU PLAN MANAGEMENT
  // ============================================================================

  const handleCreateMenuPlan = async (data: MenuPlanFormData) => {
    try {
      const newMenuPlan = await createMenuPlan(data);
      setMenuPlans((prev) => [newMenuPlan, ...prev]);
      setIsFormOpen(false);
      setEditingItem(null);
      toast({
        title: "Success",
        description: "Menu plan created successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to create menu plan",
        variant: "destructive",
      });
    }
  };

  const handleUpdateMenuPlan = async (id: string, data: Partial<MenuPlanFormData>) => {
    try {
      const updatedMenuPlan = await updateMenuPlan(id, data);
      setMenuPlans((prev) =>
        (prev || []).map((plan) => (plan._id === id ? updatedMenuPlan : plan))
      );
      setIsFormOpen(false);
      setEditingItem(null);
      toast({
        title: "Success",
        description: "Menu plan updated successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to update menu plan",
        variant: "destructive",
      });
    }
  };

  const handleDeleteMenuPlan = async (id: string) => {
    try {
      await deleteMenuPlan(id);
      setMenuPlans((prev) => (prev || []).filter((plan) => plan._id !== id));
      toast({
        title: "Success",
        description: "Menu plan deleted successfully",
      });
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to delete menu plan",
        variant: "destructive",
      });
    }
  };

  const handleGeneratePR = async (menuPlanId: string) => {
    try {
      await generatePurchaseRequest(menuPlanId);
      toast({
        title: "Success",
        description: "Purchase request generated successfully",
      });
      // Reload menu plans to get updated PR reference
      const updatedMenuPlans = await getMenuPlans();
      setMenuPlans(updatedMenuPlans);
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.message || "Failed to generate purchase request",
        variant: "destructive",
      });
    }
  };

  // ============================================================================
  // FILTERING
  // ============================================================================

  const filteredRecipes = (recipes || []).filter((recipe) => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || recipe.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const filteredMenuPlans = (menuPlans || []).filter((plan) => {
    const matchesSearch = plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || plan.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // ============================================================================
  // RENDER
  // ============================================================================

  if (loading) {
    return (
      <div className="p-6">
        <ProgressLoading progress={progress} />
        <TableSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2 text-red-600">
              <AlertCircle className="h-5 w-5" />
              <span>Error: {error}</span>
            </div>
            <Button onClick={loadData} className="mt-4">
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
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
          <h1 className="text-3xl font-bold">Manufacturing Module</h1>
          <p className="text-muted-foreground">
            Manajemen resep dan perencanaan menu untuk ahli gizi
          </p>
        </div>
        <Button onClick={loadData}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="recipes" className="flex items-center space-x-2">
            <ChefHat className="h-4 w-4" />
            <span>Resep</span>
          </TabsTrigger>
          <TabsTrigger value="menu-plans" className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Perencanaan Menu</span>
          </TabsTrigger>
        </TabsList>

        {/* Recipes Tab */}
        <TabsContent value="recipes" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Cari resep..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Kategori</SelectItem>
                {(categories || []).map((category) => (
                  <SelectItem key={category.value} value={category.value || ''}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={() => {
                setFormType("recipe");
                setEditingItem(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Tambah Resep
            </Button>
          </div>

          {/* Recipes Table */}
          <Card>
            <CardHeader>
              <CardTitle>Daftar Resep</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(filteredRecipes || []).map((recipe) => (
                  <div
                    key={recipe._id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{recipe.name}</h3>
                        <Badge variant="outline">{recipe.code}</Badge>
                        <Badge>{recipe.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {recipe.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-sm">
                        <span>Output: {recipe.outputQuantity} {recipe.outputUnit}</span>
                        <span>Bahan: {recipe.ingredients.length} item</span>
                        <span>Waktu: {recipe.preparationTime + recipe.cookingTime} menit</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFormType("recipe");
                          setEditingItem(recipe);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteRecipe(recipe._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredRecipes.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada resep ditemukan
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Menu Plans Tab */}
        <TabsContent value="menu-plans" className="space-y-4">
          {/* Filters */}
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="Cari perencanaan menu..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="approved">Disetujui</SelectItem>
                <SelectItem value="in-production">Dalam Produksi</SelectItem>
                <SelectItem value="completed">Selesai</SelectItem>
                <SelectItem value="cancelled">Dibatalkan</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={() => {
                setFormType("menu-plan");
                setEditingItem(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Tambah Perencanaan Menu
            </Button>
          </div>

          {/* Menu Plans Table */}
          <Card>
            <CardHeader>
              <CardTitle>Daftar Perencanaan Menu</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(filteredMenuPlans || []).map((plan) => (
                  <div
                    key={plan._id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{plan.name}</h3>
                        <Badge variant="outline">{plan.code}</Badge>
                        <Badge>{plan.planType}</Badge>
                        <Badge variant={plan.status === 'approved' ? 'default' : 'secondary'}>
                          {plan.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {plan.description}
                      </p>
                      <div className="flex items-center space-x-4 mt-2 text-sm">
                        <span>Target: {plan.targetServingCount} porsi</span>
                        <span>Menu: {plan.menuItems.length} item</span>
                        <span>Periode: {new Date(plan.startDate).toLocaleDateString()} - {new Date(plan.endDate).toLocaleDateString()}</span>
                        {plan.generatedPR && (
                          <span className="text-green-600">
                            <CheckCircle className="inline h-4 w-4 mr-1" />
                            PR: {plan.generatedPR.prNumber}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {plan.status === 'approved' && !plan.generatedPR && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGeneratePR(plan._id)}
                        >
                          <ShoppingCart className="h-4 w-4" />
                          Generate PR
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setFormType("menu-plan");
                          setEditingItem(plan);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteMenuPlan(plan._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {filteredMenuPlans.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    Tidak ada perencanaan menu ditemukan
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit" : "Tambah"} {formType === "recipe" ? "Resep" : "Perencanaan Menu"}
            </DialogTitle>
            <DialogDescription>
              {formType === "recipe" 
                ? "Buat atau edit resep masakan dengan bahan-bahan dan instruksi"
                : "Buat atau edit perencanaan menu harian/mingguan/bulanan"
              }
            </DialogDescription>
          </DialogHeader>
          
          {formType === "recipe" ? (
            <RecipeForm
              recipe={editingItem as Recipe}
              products={products}
              categories={categories}
              onSubmit={(data) => {
                if (editingItem) {
                  handleUpdateRecipe(editingItem._id, data);
                } else {
                  handleCreateRecipe(data);
                }
              }}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingItem(null);
              }}
            />
          ) : (
            <MenuPlanForm
              menuPlan={editingItem as MenuPlan}
              recipes={recipes}
              planTypes={planTypes}
              mealTypes={mealTypes}
              onSubmit={(data) => {
                if (editingItem) {
                  handleUpdateMenuPlan(editingItem._id, data);
                } else {
                  handleCreateMenuPlan(data);
                }
              }}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingItem(null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// ============================================================================
// RECIPE FORM COMPONENT
// ============================================================================

interface RecipeFormProps {
  recipe?: Recipe;
  products: Product[];
  categories: CategoryOption[];
  onSubmit: (data: RecipeFormData) => void;
  onCancel: () => void;
}

const RecipeForm: React.FC<RecipeFormProps> = ({
  recipe,
  products,
  categories,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<RecipeFormData>({
    name: recipe?.name || "",
    description: recipe?.description || "",
    category: recipe?.category || "sarapan",
    outputProductId: recipe?.outputProductId || "",
    outputQuantity: recipe?.outputQuantity || 1,
    outputUnit: recipe?.outputUnit || "",
    ingredients: recipe?.ingredients || [],
    instructions: recipe?.instructions || "",
    preparationTime: recipe?.preparationTime || 0,
    cookingTime: recipe?.cookingTime || 0,
    servingSize: recipe?.servingSize || 1,
    nutritionalInfo: recipe?.nutritionalInfo || {},
    allergens: recipe?.allergens || [],
    difficulty: recipe?.difficulty || "sedang",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addIngredient = () => {
    setFormData(prev => ({
      ...prev,
      ingredients: [...prev.ingredients, { productId: "", quantity: 0, unit: "" }]
    }));
  };

  const updateIngredient = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      ingredients: (prev.ingredients || []).map((ingredient, i) =>
        i === index ? { ...ingredient, [field]: value } : ingredient
      )
    }));
  };

  const removeIngredient = (index: number) => {
    setFormData(prev => ({
      ...prev,
                    ingredients: (prev.ingredients || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Nama Resep *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>Kategori *</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value as any }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
                              {(categories || []).map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Deskripsi</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Produk Output *</Label>
          <Select value={formData.outputProductId} onValueChange={(value) => setFormData(prev => ({ ...prev, outputProductId: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Pilih produk" />
            </SelectTrigger>
            <SelectContent>
                                  {(products || []).map((product) => (
                <SelectItem key={product._id} value={product._id || ''}>
                  {product.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Jumlah Output *</Label>
          <Input
            type="number"
            value={formData.outputQuantity}
            onChange={(e) => setFormData(prev => ({ ...prev, outputQuantity: parseFloat(e.target.value) }))}
            required
          />
        </div>
        <div>
          <Label>Satuan Output *</Label>
          <Input
            value={formData.outputUnit}
            onChange={(e) => setFormData(prev => ({ ...prev, outputUnit: e.target.value }))}
            required
          />
        </div>
      </div>

      <div>
        <Label>Instruksi</Label>
        <Textarea
          value={formData.instructions}
          onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
          rows={4}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Waktu Persiapan (menit)</Label>
          <Input
            type="number"
            value={formData.preparationTime}
            onChange={(e) => setFormData(prev => ({ ...prev, preparationTime: parseInt(e.target.value) }))}
          />
        </div>
        <div>
          <Label>Waktu Memasak (menit)</Label>
          <Input
            type="number"
            value={formData.cookingTime}
            onChange={(e) => setFormData(prev => ({ ...prev, cookingTime: parseInt(e.target.value) }))}
          />
        </div>
        <div>
          <Label>Ukuran Porsi</Label>
          <Input
            type="number"
            value={formData.servingSize}
            onChange={(e) => setFormData(prev => ({ ...prev, servingSize: parseInt(e.target.value) }))}
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Bahan-bahan</Label>
          <Button type="button" onClick={addIngredient} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Bahan
          </Button>
        </div>
        <div className="space-y-3">
                          {(formData.ingredients || []).map((ingredient, index) => (
            <div key={index} className="grid grid-cols-4 gap-2 items-end">
              <div>
                <Label>Produk</Label>
                <Select
                  value={ingredient.productId}
                  onValueChange={(value) => updateIngredient(index, "productId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih produk" />
                  </SelectTrigger>
                  <SelectContent>
                    {(products || []).map((product) => (
                      <SelectItem key={product._id} value={product._id || ''}>
                        {product.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jumlah</Label>
                <Input
                  type="number"
                  value={ingredient.quantity}
                  onChange={(e) => updateIngredient(index, "quantity", parseFloat(e.target.value))}
                />
              </div>
              <div>
                <Label>Satuan</Label>
                <Input
                  value={ingredient.unit}
                  onChange={(e) => updateIngredient(index, "unit", e.target.value)}
                />
              </div>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeIngredient(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">
          {recipe ? "Update" : "Buat"} Resep
        </Button>
      </DialogFooter>
    </form>
  );
};

// ============================================================================
// MENU PLAN FORM COMPONENT
// ============================================================================

interface MenuPlanFormProps {
  menuPlan?: MenuPlan;
  recipes: Recipe[];
  planTypes: CategoryOption[];
  mealTypes: CategoryOption[];
  onSubmit: (data: MenuPlanFormData) => void;
  onCancel: () => void;
}

const MenuPlanForm: React.FC<MenuPlanFormProps> = ({
  menuPlan,
  recipes,
  planTypes,
  mealTypes,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<MenuPlanFormData>({
    name: menuPlan?.name || "",
    description: menuPlan?.description || "",
    planType: menuPlan?.planType || "harian",
    startDate: menuPlan?.startDate ? new Date(menuPlan.startDate).toISOString().split('T')[0] : "",
    endDate: menuPlan?.endDate ? new Date(menuPlan.endDate).toISOString().split('T')[0] : "",
    targetServingCount: menuPlan?.targetServingCount || 100,
    menuItems: menuPlan?.menuItems || [],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const addMenuItem = () => {
    setFormData(prev => ({
      ...prev,
      menuItems: [...prev.menuItems, {
        date: new Date().toISOString().split('T')[0],
        mealType: "sarapan",
        recipeId: "",
        servingCount: 1,
        notes: ""
      }]
    }));
  };

  const updateMenuItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      menuItems: (prev.menuItems || []).map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const removeMenuItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
                    menuItems: (prev.menuItems || []).filter((_, i) => i !== index)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Nama Perencanaan *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>Tipe Perencanaan *</Label>
          <Select value={formData.planType} onValueChange={(value) => setFormData(prev => ({ ...prev, planType: value as any }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
                              {(planTypes || []).map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label>Deskripsi</Label>
        <Textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
        />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <Label>Tanggal Mulai *</Label>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>Tanggal Selesai *</Label>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
            required
          />
        </div>
        <div>
          <Label>Target Porsi *</Label>
          <Input
            type="number"
            value={formData.targetServingCount}
            onChange={(e) => setFormData(prev => ({ ...prev, targetServingCount: parseInt(e.target.value) }))}
            required
          />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <Label>Item Menu</Label>
          <Button type="button" onClick={addMenuItem} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Menu
          </Button>
        </div>
        <div className="space-y-3">
                          {(formData.menuItems || []).map((item, index) => (
            <div key={index} className="grid grid-cols-5 gap-2 items-end">
              <div>
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={item.date}
                  onChange={(e) => updateMenuItem(index, "date", e.target.value)}
                />
              </div>
              <div>
                <Label>Jenis Makanan</Label>
                <Select
                  value={item.mealType}
                  onValueChange={(value) => updateMenuItem(index, "mealType", value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(mealTypes || []).map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Resep</Label>
                <Select
                  value={item.recipeId}
                  onValueChange={(value) => updateMenuItem(index, "recipeId", value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih resep" />
                  </SelectTrigger>
                  <SelectContent>
                    {(recipes || []).map((recipe) => (
                                              <SelectItem key={recipe._id} value={recipe._id || ''}>
                        {recipe.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Jumlah Porsi</Label>
                <Input
                  type="number"
                  value={item.servingCount}
                  onChange={(e) => updateMenuItem(index, "servingCount", parseInt(e.target.value))}
                />
              </div>
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeMenuItem(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">
          {menuPlan ? "Update" : "Buat"} Perencanaan Menu
        </Button>
      </DialogFooter>
    </form>
  );
};

export default ManufacturingModule;
