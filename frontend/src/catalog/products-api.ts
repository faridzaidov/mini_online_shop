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
  if (!response.ok)
    throw new Error(`Product request failed (${response.status})`);

  return response.json() as Promise<ProductList>;
}
