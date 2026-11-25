import { apiRequest } from '../../../shared/api/api-client';
import type { MyOrder } from '../model/my-orders-types';

export const myOrdersQueryKey = (userId: string | undefined) =>
  ['my-orders', userId] as const;

export function fetchMyOrders(signal: AbortSignal) {
  return apiRequest<{ orders: MyOrder[] }>('/api/orders/my', {
    signal,
    requiresAuth: true,
  });
}
