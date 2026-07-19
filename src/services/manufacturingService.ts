import { apiRequest } from './apiClient';

const unwrapData = <T>(response: any): T => {
  return (response?.data ?? response) as T;
};

// ============================================================================
// TYPES
// ============================================================================

export interface Recipe {
  _id: string;
  code: string;
  name: string;
  description?: string;
  category: 'sarapan' | 'makan-siang' | 'makan-malam' | 'snack' | 'minuman';
  outputProductId: string;
  outputQuantity: number;
  outputUnit: string;
  ingredients: {
    productId: string;
    quantity: number;
    unit: string;
    notes?: string;
  }[];
  instructions?: string;
  preparationTime: number;
  cookingTime: number;
  servingSize: number;
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
  };
  allergens?: string[];
  difficulty: 'mudah' | 'sedang' | 'sulit';
  isActive: boolean;
  entityId: string;
  entityType: string;
  entityName?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  // Populated fields
  outputProduct?: {
    _id: string;
    name: string;
    code: string;
    unit: string;
  };
  populatedIngredients?: Array<{
    productId: {
      _id: string;
      name: string;
      code: string;
      unit: string;
      unitPrice: number;
    };
    quantity: number;
    unit: string;
    notes?: string;
  }>;
}

export interface MenuPlan {
  _id: string;
  code: string;
  name: string;
  description?: string;
  planType: 'harian' | 'mingguan' | 'bulanan';
  startDate: string;
  endDate: string;
  targetServingCount: number;
  menuItems: {
    date: string;
    mealType: 'sarapan' | 'makan-siang' | 'makan-malam' | 'snack';
    recipeId: string;
    servingCount: number;
    notes?: string;
  }[];
  status: 'draft' | 'approved' | 'in-production' | 'completed' | 'cancelled';
  approvedBy?: string;
  approvedAt?: string;
  generatedPRId?: string;
  prGeneratedAt?: string;
  entityId: string;
  entityType: string;
  entityName?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  isActive: boolean;
  // Populated fields
  populatedMenuItems?: Array<{
    date: string;
    mealType: 'sarapan' | 'makan-siang' | 'makan-malam' | 'snack';
    recipeId: {
      _id: string;
      name: string;
      code: string;
      category: string;
      ingredients?: Array<{
        productId: string;
        quantity: number;
        unit: string;
      }>;
    };
    servingCount: number;
    notes?: string;
  }>;
  generatedPR?: {
    _id: string;
    prNumber: string;
    status: string;
  };
}

export interface RecipeFormData {
  name: string;
  description?: string;
  category: 'sarapan' | 'makan-siang' | 'makan-malam' | 'snack' | 'minuman';
  outputProductId: string;
  outputQuantity: number;
  outputUnit: string;
  ingredients: {
    productId: string;
    quantity: number;
    unit: string;
    notes?: string;
  }[];
  instructions?: string;
  preparationTime: number;
  cookingTime: number;
  servingSize: number;
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
  };
  allergens?: string[];
  difficulty: 'mudah' | 'sedang' | 'sulit';
}

export interface MenuPlanFormData {
  name: string;
  description?: string;
  planType: 'harian' | 'mingguan' | 'bulanan';
  startDate: string;
  endDate: string;
  targetServingCount: number;
  menuItems: {
    date: string;
    mealType: 'sarapan' | 'makan-siang' | 'makan-malam' | 'snack';
    recipeId: string;
    servingCount: number;
    notes?: string;
  }[];
}

export interface CategoryOption {
  value: string;
  label: string;
}

// ============================================================================
// RECIPE SERVICES
// ============================================================================

export const getRecipes = async (params?: {
  search?: string;
  category?: string;
  status?: string;
}): Promise<Recipe[]> => {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.category) queryParams.append('category', params.category);
  if (params?.status) queryParams.append('status', params.status);

  const endpoint = `/manufacturing/recipes${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
  const response = await apiRequest<{ data: Recipe[] }>(endpoint);
  return unwrapData<Recipe[]>(response);
};

export const getRecipe = async (id: string): Promise<Recipe> => {
  const response = await apiRequest<{ data: Recipe }>(`/manufacturing/recipes/${id}`);
  return unwrapData<Recipe>(response);
};

export const createRecipe = async (data: RecipeFormData): Promise<Recipe> => {
  const response = await apiRequest<{ data: Recipe }>('/manufacturing/recipes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return unwrapData<Recipe>(response);
};

export const updateRecipe = async (id: string, data: Partial<RecipeFormData>): Promise<Recipe> => {
  const response = await apiRequest<{ data: Recipe }>(`/manufacturing/recipes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return unwrapData<Recipe>(response);
};

export const deleteRecipe = async (id: string): Promise<void> => {
  await apiRequest(`/manufacturing/recipes/${id}`, {
    method: 'DELETE',
  });
};

// ============================================================================
// MENU PLAN SERVICES
// ============================================================================

export const getMenuPlans = async (params?: {
  search?: string;
  planType?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<MenuPlan[]> => {
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.planType) queryParams.append('planType', params.planType);
  if (params?.status) queryParams.append('status', params.status);
  if (params?.startDate) queryParams.append('startDate', params.startDate);
  if (params?.endDate) queryParams.append('endDate', params.endDate);

  const endpoint = `/manufacturing/menu-plans${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
  const response = await apiRequest<{ data: MenuPlan[] }>(endpoint);
  return unwrapData<MenuPlan[]>(response);
};

export const getMenuPlan = async (id: string): Promise<MenuPlan> => {
  const response = await apiRequest<{ data: MenuPlan }>(`/manufacturing/menu-plans/${id}`);
  return unwrapData<MenuPlan>(response);
};

export const createMenuPlan = async (data: MenuPlanFormData): Promise<MenuPlan> => {
  const response = await apiRequest<{ data: MenuPlan }>('/manufacturing/menu-plans', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return unwrapData<MenuPlan>(response);
};

export const updateMenuPlan = async (id: string, data: Partial<MenuPlanFormData>): Promise<MenuPlan> => {
  const response = await apiRequest<{ data: MenuPlan }>(`/manufacturing/menu-plans/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
  return unwrapData<MenuPlan>(response);
};

export const deleteMenuPlan = async (id: string): Promise<void> => {
  await apiRequest(`/manufacturing/menu-plans/${id}`, {
    method: 'DELETE',
  });
};

export const generatePurchaseRequest = async (id: string): Promise<{
  purchaseRequest: any;
  menuPlanId: string;
}> => {
  const response = await apiRequest<{ data: { purchaseRequest: any; menuPlanId: string } }>(`/manufacturing/menu-plans/${id}/generate-pr`, {
    method: 'POST',
  });
  return unwrapData<{ purchaseRequest: any; menuPlanId: string }>(response);
};

// ============================================================================
// UTILITY SERVICES
// ============================================================================

export const getRecipeCategories = async (): Promise<CategoryOption[]> => {
  const response = await apiRequest<{ data: CategoryOption[] }>('/manufacturing/categories');
  return unwrapData<CategoryOption[]>(response);
};

export const getPlanTypes = async (): Promise<CategoryOption[]> => {
  const response = await apiRequest<{ data: CategoryOption[] }>('/manufacturing/plan-types');
  return unwrapData<CategoryOption[]>(response);
};

export const getMealTypes = async (): Promise<CategoryOption[]> => {
  const response = await apiRequest<{ data: CategoryOption[] }>('/manufacturing/meal-types');
  return unwrapData<CategoryOption[]>(response);
}; 