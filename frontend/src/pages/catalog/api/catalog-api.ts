import { apiRequest } from '../../../shared/api/api-client';
import type { Product } from '../../../shared/products/product';

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  categories: string[];
}

export const pageSize = 8;

interface ProductFilters {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  page: number;
  sort?: 'priceAsc' | 'priceDesc';
}

export function fetchProducts(
  { q, category, minPrice, maxPrice, page, sort }: ProductFilters,
  signal: AbortSignal,
): Promise<ProductList> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (q) params.set('q', q);
  if (category) params.set('category', category);
  if (minPrice !== undefined) params.set('minPrice', minPrice);
  if (maxPrice !== undefined) params.set('maxPrice', maxPrice);
  params.set('sortBy', sort ? 'price' : 'createdAt');
  params.set('sortOrder', sort === 'priceAsc' ? 'asc' : 'desc');

  return apiRequest<ProductList>(`/api/products?${params}`, { signal });
}
