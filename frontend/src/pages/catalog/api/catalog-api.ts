import { apiRequest } from '../../../shared/api/api-client';
import type { Product } from '../../../shared/products/product';

export interface ProductList {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
  categories: string[];
}

export const pageSize = 12;

interface ProductFilters {
  q?: string;
  category?: string;
  page: number;
}

export function fetchProducts(
  { q, category, page }: ProductFilters,
  signal: AbortSignal,
): Promise<ProductList> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (q) params.set('q', q);
  if (category) params.set('category', category);

  return apiRequest<ProductList>(`/api/products?${params}`, { signal });
}
