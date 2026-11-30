import { apiRequest } from '../../../../shared/api/api-client';

export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';

export interface AdminStatistics {
  productCount: number;
  orderCount: number;
  deliveredAmount: string;
  ordersByStatus: { status: OrderStatus; count: number }[];
  dailyOrders: { date: string; count: number }[];
}

export function fetchAdminStatistics(signal: AbortSignal) {
  return apiRequest<AdminStatistics>('/api/admin/statistics', {
    signal,
    requiresAuth: true,
  });
}
