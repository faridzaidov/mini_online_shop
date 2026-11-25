import { readProductResponse } from '../../../shared/products/product-response';
import type { Product } from '../../../shared/products/product';

export async function fetchProduct(
  productId: string,
  signal: AbortSignal,
): Promise<Product | null> {
  const response = await fetch(
    `/api/products/${encodeURIComponent(productId)}`,
    { signal },
  );
  if (response.status === 404) {
    return null;
  }

  return readProductResponse<Product>(response);
}
