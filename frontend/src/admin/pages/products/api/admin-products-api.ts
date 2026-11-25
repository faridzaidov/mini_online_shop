import { apiRequest } from '../../../../shared/api/api-client';
import type { Product } from '../../../../shared/products/product';
import type {
  AdminProductList,
  ProductChange,
  ProductListParams,
} from '../model/admin-product-types';

export function fetchAdminProducts(
  { page, pageSize, sortBy, sortOrder }: ProductListParams,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortBy,
    sortOrder,
  });
  return apiRequest<AdminProductList>(`/api/products?${params}`, {
    signal,
    requiresAuth: true,
  });
}

export function changeProduct(change: ProductChange): Promise<Product | void> {
  const path =
    change.kind === 'create'
      ? '/api/products'
      : (`/api/products/${encodeURIComponent(change.id)}` as const);
  if (change.kind === 'delete') {
    return apiRequest<void>(path, {
      method: 'DELETE',
      expectedStatus: 204,
      requiresAuth: true,
    });
  }

  const creating = change.kind === 'create';
  return apiRequest<Product>(path, {
    method: creating ? 'POST' : 'PUT',
    expectedStatus: creating ? 201 : 200,
    requiresAuth: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(change.input),
  });
}
