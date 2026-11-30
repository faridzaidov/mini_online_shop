import { OrderStatus } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';

function recentDays() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, index) => {
    const start = new Date(today);
    start.setUTCDate(today.getUTCDate() - 6 + index);
    const end = new Date(start);
    end.setUTCDate(start.getUTCDate() + 1);

    return { date: start.toISOString().slice(0, 10), start, end };
  });
}

export async function getAdminStatistics() {
  const prisma = getPrisma();
  const days = recentDays();
  const [productCount, statusGroups, deliveredAmount, dailyCounts] =
    await Promise.all([
      prisma.product.count(),
      prisma.order.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
      prisma.order.aggregate({
        where: { status: 'delivered' },
        _sum: { totalPrice: true },
      }),
      Promise.all(
        days.map(({ start, end }) =>
          prisma.order.count({
            where: { createdAt: { gte: start, lt: end } },
          }),
        ),
      ),
    ]);

  const ordersByStatus = Object.values(OrderStatus).map((status) => ({
    status,
    count:
      statusGroups.find((group) => group.status === status)?._count._all ?? 0,
  }));

  return {
    productCount,
    orderCount: ordersByStatus.reduce((total, group) => total + group.count, 0),
    deliveredAmount: deliveredAmount._sum.totalPrice?.toFixed(2) ?? '0.00',
    ordersByStatus,
    dailyOrders: days.map(({ date }, index) => ({
      date,
      count: dailyCounts[index],
    })),
  };
}
