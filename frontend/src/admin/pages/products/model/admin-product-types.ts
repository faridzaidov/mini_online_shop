import type { z } from 'zod';
import type { Product } from '../../../../shared/products/product';
import type { adminProductSchema } from './admin-product-schema';

export const sortFields = ['name', 'price', 'stock', 'category'] as const;

export interface ProductListParams {
  page: number;
  pageSize: number;
  sortBy: (typeof sortFields)[number];
  sortOrder: 'asc' | 'desc';
}

export interface AdminProductList {
  items: Product[];
  total: number;
  page: number;
  pageSize: number;
}

type ProductInput = z.output<typeof adminProductSchema>;

export type ProductChange =
  | { kind: 'create'; input: ProductInput }
  | { kind: 'update'; id: string; input: ProductInput }
  | { kind: 'delete'; id: string };
