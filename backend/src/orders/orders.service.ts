import { Prisma } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';
import { serializeOrderTotal } from './orders.serialization.js';
import type { OrderInput } from './orders.validation.js';

const orderItemsQuery = {
  orderBy: { productId: 'asc' },
  select: {
    id: true,
    productId: true,
    productName: true,
    imageUrl: true,
    quantity: true,
    unitPrice: true,
  },
} satisfies Prisma.Order$itemsArgs;

type OrderAmounts = Pick<
  Prisma.OrderGetPayload<{ include: { items: typeof orderItemsQuery } }>,
  'totalPrice' | 'items'
>;

function serializeOrder<T extends OrderAmounts>({ items, ...order }: T) {
  return {
    ...serializeOrderTotal(order),
    items: items.map((item) => ({
      ...item,
      unitPrice: item.unitPrice.toFixed(2),
    })),
  };
}

export class OrderProductError extends Error {
  constructor(
    public readonly status: 404 | 409,
    public readonly productId: string,
    message: string,
  ) {
    super(message);
  }
}

export async function createOrder(
  userId: string,
  { items, ...buyer }: OrderInput,
) {
  // Lock products in the same order even when callers supply items in a different order.
  const sortedItems = [...items].sort((a, b) =>
    a.productId.localeCompare(b.productId),
  );

  return getPrisma().$transaction(
    async (transaction) => {
      const orderItems = [];
      let totalInCents = 0n;

      for (const { productId, quantity } of sortedItems) {
        const [product] = await transaction.product.updateManyAndReturn({
          where: { id: productId, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
          select: { name: true, price: true, imageUrl: true },
        });

        if (!product) {
          const existing = await transaction.product.findUnique({
            where: { id: productId },
            select: { id: true },
          });
          if (!existing)
            throw new OrderProductError(404, productId, 'Məhsul tapılmadı.');
          throw new OrderProductError(
            409,
            productId,
            'Məhsulun stoku sifariş üçün kifayət etmir.',
          );
        }

        totalInCents +=
          BigInt(product.price.toFixed(2).replace('.', '')) * BigInt(quantity);
        orderItems.push({
          productId,
          productName: product.name,
          imageUrl: product.imageUrl,
          quantity,
          unitPrice: product.price,
        });
      }

      const cents = (totalInCents % 100n).toString().padStart(2, '0');
      const totalPrice = `${totalInCents / 100n}.${cents}`;
      const order = await transaction.order.create({
        data: { ...buyer, userId, totalPrice, items: { create: orderItems } },
        include: { items: orderItemsQuery },
      });

      return serializeOrder(order);
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

export async function listMyOrders(userId: string) {
  const orders = await getPrisma().order.findMany({
    where: { userId },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    select: {
      id: true,
      createdAt: true,
      status: true,
      totalPrice: true,
      items: orderItemsQuery,
    },
  });

  return orders.map(serializeOrder);
}
