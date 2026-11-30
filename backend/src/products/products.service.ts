import { Prisma, type Product } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';
import type {
  ProductInput,
  ProductListOptions,
} from './products.validation.js';

function serializeProduct(product: Product) {
  return { ...product, price: product.price.toFixed(2) };
}

export async function listProducts({
  q,
  category,
  minPrice,
  maxPrice,
  page,
  pageSize,
  sortBy,
  sortOrder,
}: ProductListOptions) {
  const prisma = getPrisma();
  const where: Prisma.ProductWhereInput = { category };

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      ...(minPrice !== undefined && { gte: minPrice }),
      ...(maxPrice !== undefined && { lte: maxPrice }),
    };
  }

  if (q !== undefined) {
    where.name = {
      contains: q.replace(/[\\%_]/g, '\\$&'),
      mode: 'insensitive',
    };
  }

  const [products, total, categories] = await prisma.$transaction(
    [
      prisma.product.findMany({
        where,
        orderBy: [{ [sortBy]: sortOrder }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.product.count({ where }),
      prisma.product.groupBy({
        by: ['category'],
        orderBy: { category: 'asc' },
      }),
    ],
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
  );

  return {
    items: products.map(serializeProduct),
    total,
    page,
    pageSize,
    categories: categories.map(({ category }) => category),
  };
}

export async function findProduct(id: string) {
  const product = await getPrisma().product.findUnique({ where: { id } });
  return product ? serializeProduct(product) : null;
}

export async function createProduct(input: ProductInput) {
  return serializeProduct(await getPrisma().product.create({ data: input }));
}

export async function updateProduct(id: string, input: ProductInput) {
  const [product] = await getPrisma().product.updateManyAndReturn({
    where: { id },
    data: input,
  });
  return product ? serializeProduct(product) : null;
}

export async function deleteProduct(id: string) {
  const { count } = await getPrisma().product.deleteMany({ where: { id } });
  return count > 0;
}
