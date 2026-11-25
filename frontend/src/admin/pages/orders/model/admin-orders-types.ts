import type { OrderStatus } from '../../../../pages/my-orders/model/my-orders-types';

export const orderStatusLabels = {
  pending: 'Gözləyir',
  confirmed: 'Təsdiqlənib',
  delivered: 'Çatdırılıb',
  cancelled: 'Ləğv edilib',
} satisfies Record<OrderStatus, string>;

export const orderStatuses = Object.keys(orderStatusLabels) as OrderStatus[];
export const orderSortFields = ['createdAt', 'totalPrice', 'status'] as const;

export interface AdminOrder {
  id: string;
  name: string;
  createdAt: string;
  totalPrice: string;
  status: OrderStatus;
}

export interface AdminOrdersList {
  orders: AdminOrder[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminOrderParams {
  page: number;
  pageSize: number;
  status: OrderStatus | '';
  sortBy: (typeof orderSortFields)[number];
  sortOrder: 'asc' | 'desc';
}

export type OrderStatusChange = Pick<AdminOrder, 'id' | 'status'>;
