import { Product } from '@/lib/db';
import { api } from './apiClient';

interface ProductResponse {
  success: boolean;
  count: number;
  data: Product[];
}

interface SingleProductResponse {
  success: boolean;
  data: Product;
}

interface CreateUpdateResponse {
  success: boolean;
  message: string;
  data: Product;
}

interface DeleteResponse {
  success: boolean;
  message: string;
}

export async function getProducts(): Promise<Product[]> {
  try {
    console.log('ProductService: Fetching products...');
    
    // Backend returns { success: true, data: Product[], count: number }
    const response = await api.get<Product[]>('/products');
    
    console.log('ProductService: Raw response:', response);
    console.log('ProductService: Response type:', typeof response);
    console.log('ProductService: Is array:', Array.isArray(response));
    
    // apiClient already handles the response format, so we get Product[] directly
    if (Array.isArray(response)) {
      console.log('ProductService: Successfully loaded', response.length, 'products');
      if (response.length > 0) {
        console.log('ProductService: Sample product:', {
          id: response[0]._id,
          name: response[0].name,
          category: response[0].category
        });
      }
      return response;
    } else {
      console.warn('ProductService: Unexpected response format:', response);
      return [];
    }
  } catch (error) {
    console.error('ProductService: Error fetching products:', error);
    throw new Error('Failed to fetch products. Please try again.');
  }
}

export async function getProductById(id: string): Promise<Product> {
  try {
    const response = await api.get<Product>(`/products/${id}`);
    
    if (response && response._id) {
      return response;
    } else {
      throw new Error('Product not found');
    }
  } catch (error) {
    console.error('Error fetching product by ID:', error);
    throw new Error('Failed to fetch product details. Please try again.');
  }
}

export async function createProduct(product: Partial<Product>): Promise<Product> {
  try {
    const response = await api.post<any>('/products', product);
    
    // Handle different response formats from backend
    let productData: Product;
    
    if (response && response.product) {
      // Direct response format
      productData = response.product;
    } else if (response && response.data && response.data.product) {
      // Wrapped response format from middleware
      productData = response.data.product;
    } else if (response && response._id) {
      // Direct Product object
      productData = response;
    } else {
      throw new Error('Failed to create product - invalid response format');
    }
    
    if (productData && productData._id) {
      return productData;
    } else {
      throw new Error('Failed to create product - invalid product data');
    }
  } catch (error) {
    console.error('Error creating product:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to create product. Please try again.');
  }
}

export async function updateProduct(id: string, product: Partial<Product>): Promise<Product> {
  try {
    const response = await api.put<any>(`/products/${id}`, product);
    
    // Handle different response formats from backend
    let productData: Product;
    
    if (response && response.product) {
      // Direct response format
      productData = response.product;
    } else if (response && response.data && response.data.product) {
      // Wrapped response format from middleware
      productData = response.data.product;
    } else if (response && response._id) {
      // Direct Product object
      productData = response;
    } else {
      throw new Error('Failed to update product - invalid response format');
    }
    
    if (productData && productData._id) {
      return productData;
    } else {
      throw new Error('Failed to update product - invalid product data');
    }
  } catch (error) {
    console.error('Error updating product:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to update product. Please try again.');
  }
}

export async function deleteProduct(id: string): Promise<boolean> {
  try {
    const response = await api.delete<any>(`/products/${id}`);
    
    // Check if the response indicates success
    if (response && response.success) {
      console.log('ProductService: Product deleted successfully:', response.message);
      return true;
    } else {
      throw new Error(response?.message || 'Failed to delete product');
    }
  } catch (error) {
    console.error('Error deleting product:', error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to delete product. Please try again.');
  }
}

export async function searchProducts(query: string): Promise<Product[]> {
  try {
    const response = await api.get<Product[]>(`/products?search=${encodeURIComponent(query)}`);
    
    if (Array.isArray(response)) {
      return response;
    } else {
      console.warn('ProductService: Unexpected search response format:', response);
      return [];
    }
  } catch (error) {
    console.error('Error searching products:', error);
    throw new Error('Failed to search products. Please try again.');
  }
}