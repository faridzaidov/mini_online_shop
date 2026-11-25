import { Prisma, type OrderStatus } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';
import type { AdminOrderListOptions } from './admin-orders.validation.js';
import { serializeOrderTotal } from './orders.serialization.js';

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
  const [order] = await getPrisma().order.updateManyAndReturn({
    where: { id },
    data: { status },
    select: orderSummary,
  });

  return order ? serializeOrderTotal(order) : null;
}
