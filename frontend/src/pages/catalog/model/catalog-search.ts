import { pageSize } from '../api/catalog-api';

export interface CatalogSearch {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  page?: number;
  sort?: 'priceAsc' | 'priceDesc';
}

export function parseCatalogSearch(search: string) {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};

  for (const key of ['q', 'category', 'minPrice', 'maxPrice', 'page', 'sort']) {
    const values = params.getAll(key);
    if (values.length === 1) result[key] = values[0];
  }

  return result;
}

function readText(value: unknown) {
  return typeof value === 'string' && value.trim() && !value.includes('\0')
    ? value
    : undefined;
}

function readPrice(value: unknown) {
  if (typeof value !== 'string') return undefined;
  const price = value.trim();
  return /^\d{1,10}(?:\.\d{1,2})?$/.test(price) ? price : undefined;
}

export function validateCatalogSearch(
  search: Record<string, unknown>,
): CatalogSearch {
  const rawPage = search.page;
  const minPrice = readPrice(search.minPrice);
  const maxPrice = readPrice(search.maxPrice);
  const page =
    typeof rawPage === 'string' && /^\d+$/.test(rawPage)
      ? Number(rawPage)
      : rawPage;

  return {
    q: readText(search.q)?.trim(),
    category: readText(search.category),
    minPrice,
    maxPrice:
      minPrice !== undefined &&
      maxPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
        ? undefined
        : maxPrice,
    sort:
      search.sort === 'priceAsc' || search.sort === 'priceDesc'
        ? search.sort
        : undefined,
    page:
      typeof page === 'number' &&
      Number.isSafeInteger(page) &&
      page > 1 &&
      Number.isSafeInteger((page - 1) * pageSize)
        ? page
        : undefined,
  };
}
