import { Prisma, type Product } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';

interface ProductListOptions {
  q?: string;
  category?: string;
  page: number;
  pageSize: number;
}

function serializeProduct(product: Product) {
  return { ...product, price: product.price.toFixed(2) };
}

export async function listProducts({
  q,
  category,
  page,
  pageSize,
}: ProductListOptions) {
  const prisma = getPrisma();
  const where: Prisma.ProductWhereInput = { category };

  if (q !== undefined) {
    // Treat PostgreSQL LIKE pattern characters as literal search text.
    where.name = {
      contains: q.replace(/[\\%_]/g, '\\$&'),
      mode: 'insensitive',
    };
  }

  const [products, total, categories] = await prisma.$transaction(
    [
      prisma.product.findMany({
        where,
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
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
