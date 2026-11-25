import { ApiError, apiRequest } from '../../../shared/api/api-client';
import type { Product } from '../../../shared/products/product';

export async function fetchProduct(
  productId: string,
  signal: AbortSignal,
): Promise<Product | null> {
  try {
    return await apiRequest<Product>(
      `/api/products/${encodeURIComponent(productId)}`,
      { signal },
    );
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
