export interface Product {
  id: string;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  category: string;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}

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

export async function fetchProducts(
  { q, category, page }: ProductFilters,
  signal: AbortSignal,
): Promise<ProductList> {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (q) params.set('q', q);
  if (category) params.set('category', category);

  const response = await fetch(`/api/products?${params}`, { signal });
  return readProductResponse<ProductList>(response);
}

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

function readProductResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Product request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}
