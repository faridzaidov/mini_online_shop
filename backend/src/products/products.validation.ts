const sortFields = ['name', 'price', 'stock', 'category', 'createdAt'] as const;
const listParameters = new Set([
  'q',
  'category',
  'minPrice',
  'maxPrice',
  'page',
  'pageSize',
  'sortBy',
  'sortOrder',
]);
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export interface ProductListOptions {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  page: number;
  pageSize: number;
  sortBy: (typeof sortFields)[number];
  sortOrder: 'asc' | 'desc';
}

export interface ProductInput {
  name: string;
  price: string;
  stock: number;
  category: string;
  description: string | null;
  imageUrl: string;
}

type Validation<T> = { data: T } | { message: string };

export function isProductId(id: string) {
  return uuidPattern.test(id);
}

function isQueryText(value: unknown): value is string | undefined {
  return (
    value === undefined ||
    (typeof value === 'string' && value.trim() !== '' && !value.includes('\0'))
  );
}

function parsePositiveInteger(value: unknown, defaultValue: number) {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;

  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

function parsePriceBound(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^\d{1,10}(?:\.\d{1,2})?$/.test(value))
    return null;
  return value;
}

export function validateProductList(
  query: Record<string, unknown>,
): Validation<ProductListOptions> {
  const { q, category, sortBy = 'name', sortOrder = 'asc' } = query;

  if (Object.keys(query).some((key) => !listParameters.has(key))) {
    return {
      message:
        'Yalnız q, category, minPrice, maxPrice, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.',
    };
  }

  if (!isQueryText(q) || !isQueryText(category)) {
    return { message: 'q və category boş olmayan tək mətn dəyəri olmalıdır.' };
  }

  const minPrice = parsePriceBound(query.minPrice);
  const maxPrice = parsePriceBound(query.maxPrice);
  if (minPrice === null || maxPrice === null) {
    return {
      message:
        'Qiymət 0–9999999999.99 aralığında, ən çox iki onluq rəqəmlə yazılmalıdır.',
    };
  }
  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number(minPrice) > Number(maxPrice)
  ) {
    return { message: 'Minimum qiymət maksimum qiymətdən böyük ola bilməz.' };
  }

  const sortField = sortFields.find((field) => field === sortBy);
  if (!sortField)
    return {
      message: 'sortBy name, price, stock, category və ya createdAt olmalıdır.',
    };
  if (sortOrder !== 'asc' && sortOrder !== 'desc')
    return { message: 'sortOrder asc və ya desc olmalıdır.' };

  const page = parsePositiveInteger(query.page, 1);
  const pageSize = parsePositiveInteger(query.pageSize, 12);

  if (pageSize === null || pageSize > 100) {
    return { message: 'pageSize 1–100 aralığında tam ədəd olmalıdır.' };
  }

  if (page === null || !Number.isSafeInteger((page - 1) * pageSize)) {
    return {
      message: 'page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.',
    };
  }

  return {
    data: {
      q: q?.trim(),
      category,
      minPrice,
      maxPrice,
      page,
      pageSize,
      sortBy: sortField,
      sortOrder,
    },
  };
}

function readText(value: unknown) {
  return typeof value === 'string' && !value.includes('\0') ? value.trim() : '';
}

function isImageUrl(value: string) {
  if (!/^https?:\/\//i.test(value) || /\s/.test(value)) return false;

  try {
    const { protocol, username, password } = new URL(value);
    return (
      (protocol === 'http:' || protocol === 'https:') && !username && !password
    );
  } catch {
    return false;
  }
}

export function validateProduct(body: unknown): Validation<ProductInput> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { message: 'Məhsul məlumatı JSON obyekti olmalıdır.' };
  }

  const input = body as Record<string, unknown>;
  const name = readText(input.name);
  const category = readText(input.category);
  const imageUrl = readText(input.imageUrl);
  const price =
    typeof input.price === 'number'
      ? String(input.price)
      : readText(input.price);
  const { stock, description } = input;

  if (!name || [...name].length > 100)
    return { message: 'Məhsul adı 1–100 simvol olmalıdır.' };
  if (!/^\d{1,10}(?:\.\d{1,2})?$/.test(price) || Number(price) <= 0) {
    return {
      message:
        'Qiymət müsbət olmalı, tam hissəsi ən çox 10, onluq hissəsi isə ən çox 2 rəqəmdən ibarət olmalıdır.',
    };
  }
  if (
    typeof stock !== 'number' ||
    !Number.isInteger(stock) ||
    stock < 0 ||
    stock > 2_147_483_647
  ) {
    return { message: 'Stok 0–2147483647 aralığında tam ədəd olmalıdır.' };
  }
  if (!category) return { message: 'Kateqoriya boş ola bilməz.' };
  if (
    description != null &&
    (typeof description !== 'string' || description.includes('\0'))
  ) {
    return { message: 'Təsvir mətn və ya null olmalıdır.' };
  }
  if (!isImageUrl(imageUrl))
    return { message: 'Şəkil linki düzgün HTTP və ya HTTPS ünvanı olmalıdır.' };

  return {
    data: {
      name,
      price,
      stock,
      category,
      description: description ?? null,
      imageUrl,
    },
  };
}
