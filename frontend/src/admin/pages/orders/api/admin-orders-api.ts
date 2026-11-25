import { apiRequest } from '../../../../shared/api/api-client';
import type {
  AdminOrder,
  AdminOrderParams,
  AdminOrdersList,
  OrderStatusChange,
} from '../model/admin-orders-types';

export const adminOrdersQueryKey = ['admin-orders'] as const;

export function fetchAdminOrders(
  { page, pageSize, status, sortBy, sortOrder }: AdminOrderParams,
  signal: AbortSignal,
) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
    sortBy,
    sortOrder,
  });
  if (status) params.set('status', status);

  return apiRequest<AdminOrdersList>(`/api/orders?${params}`, {
    signal,
    requiresAuth: true,
  });
}

export function updateOrderStatus({ id, status }: OrderStatusChange) {
  return apiRequest<{ order: AdminOrder }>(
    `/api/orders/${encodeURIComponent(id)}/status`,
    {
      method: 'PATCH',
      expectedStatus: 200,
      requiresAuth: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    },
  );
}
