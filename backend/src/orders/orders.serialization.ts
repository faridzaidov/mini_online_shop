import type { Prisma } from '../../generated/prisma/client.js';

export function serializeOrderTotal<T extends { totalPrice: Prisma.Decimal }>({
  totalPrice,
  ...order
}: T) {
  return { ...order, totalPrice: totalPrice.toFixed(2) };
}
