import { pageSize } from '../api/catalog-api';

export interface CatalogSearch {
  q?: string;
  category?: string;
  page?: number;
  sort?: 'priceAsc' | 'priceDesc';
}

export function parseCatalogSearch(search: string) {
  const params = new URLSearchParams(search);
  const result: Record<string, string> = {};

  for (const key of ['q', 'category', 'page', 'sort']) {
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

export function validateCatalogSearch(
  search: Record<string, unknown>,
): CatalogSearch {
  const rawPage = search.page;
  const page =
    typeof rawPage === 'string' && /^\d+$/.test(rawPage)
      ? Number(rawPage)
      : rawPage;

  return {
    q: readText(search.q)?.trim(),
    category: readText(search.category),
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
