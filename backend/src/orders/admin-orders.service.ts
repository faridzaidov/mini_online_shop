import { Prisma, type OrderStatus } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';
import type { AdminOrderListOptions } from './admin-orders.validation.js';
import { serializeOrderTotal } from './orders.serialization.js';
import { OrderProductError } from './orders.service.js';

const maxStock = 2_147_483_647;

const orderSummary = {
  id: true,
  name: true,
  createdAt: true,
  status: true,
  totalPrice: true,
} satisfies Prisma.OrderSelect;

export async function listOrders({
  status,
  page,
  pageSize,
  sortBy,
  sortOrder,
}: AdminOrderListOptions) {
  const prisma = getPrisma();
  const where: Prisma.OrderWhereInput = { status };

  const [orders, total] = await prisma.$transaction(
    [
      prisma.order.findMany({
        where,
        orderBy: [{ [sortBy]: sortOrder }, { id: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: orderSummary,
      }),
      prisma.order.count({ where }),
    ],
    { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
  );

  return { orders: orders.map(serializeOrderTotal), total, page, pageSize };
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  return getPrisma().$transaction(
    async (transaction) => {
      // Claim the transition before adjusting stock. Retry if another update won.
      for (;;) {
        const current = await transaction.order.findUnique({
          where: { id },
          select: { status: true },
        });
        if (!current) return null;

        const [order] = await transaction.order.updateManyAndReturn({
          where: { id, status: current.status },
          data: { status },
          select: orderSummary,
        });
        if (!order) continue;

        if ((current.status === 'cancelled') !== (status === 'cancelled')) {
          await adjustOrderStock(transaction, id, status === 'cancelled');
        }

        return serializeOrderTotal(order);
      }
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted },
  );
}

async function adjustOrderStock(
  transaction: Prisma.TransactionClient,
  orderId: string,
  restoreStock: boolean,
) {
  const items = await transaction.orderItem.findMany({
    where: { orderId },
    orderBy: { productId: 'asc' },
    select: { productId: true, quantity: true },
  });

  for (const { productId, quantity } of items) {
    const { count } = await transaction.product.updateMany({
      where: {
        id: productId,
        stock: restoreStock ? { lte: maxStock - quantity } : { gte: quantity },
      },
      data: {
        stock: restoreStock ? { increment: quantity } : { decrement: quantity },
      },
    });
    if (count) continue;

    const product = await transaction.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (restoreStock && !product) continue;

    const message = restoreStock
      ? 'Məhsulun stoku icazə verilən həddi keçər.'
      : product
        ? 'Məhsulun stoku sifarişi bərpa etmək üçün kifayət etmir.'
        : 'Sifarişi bərpa etmək üçün lazım olan məhsul silinib.';
    throw new OrderProductError(409, productId, message);
  }
}
