import { OrderStatus } from '../../generated/prisma/client.js';
import { isUuid } from './orders.validation.js';

const sortFields = ['createdAt', 'totalPrice', 'status'] as const;
const listParameters = new Set([
  'status',
  'page',
  'pageSize',
  'sortBy',
  'sortOrder',
]);
const statuses = Object.values(OrderStatus);

export interface AdminOrderListOptions {
  status?: OrderStatus;
  page: number;
  pageSize: number;
  sortBy: (typeof sortFields)[number];
  sortOrder: 'asc' | 'desc';
}

type Validation<T> = { data: T } | { message: string };

function isOrderStatus(value: unknown): value is OrderStatus {
  return statuses.some((status) => status === value);
}

function readPositiveInteger(value: unknown, fallback: number) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;

  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export function validateAdminOrderList(
  query: Record<string, unknown>,
): Validation<AdminOrderListOptions> {
  const { status, sortBy = 'createdAt', sortOrder = 'desc' } = query;

  if (Object.keys(query).some((key) => !listParameters.has(key))) {
    return {
      message:
        'Yalnız status, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.',
    };
  }

  if (status !== undefined && !isOrderStatus(status)) {
    return {
      message:
        'status pending, confirmed, delivered və ya cancelled olmalıdır.',
    };
  }

  const sortField = sortFields.find((field) => field === sortBy);
  if (!sortField)
    return { message: 'sortBy createdAt, totalPrice və ya status olmalıdır.' };
  if (sortOrder !== 'asc' && sortOrder !== 'desc')
    return { message: 'sortOrder asc və ya desc olmalıdır.' };

  const page = readPositiveInteger(query.page, 1);
  const pageSize = readPositiveInteger(query.pageSize, 12);

  if (pageSize === null || pageSize > 100) {
    return { message: 'pageSize 1–100 aralığında tam ədəd olmalıdır.' };
  }
  if (page === null || !Number.isSafeInteger((page - 1) * pageSize)) {
    return {
      message: 'page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.',
    };
  }

  return { data: { status, page, pageSize, sortBy: sortField, sortOrder } };
}

export function validateOrderStatusUpdate(
  id: unknown,
  body: unknown,
): Validation<{ id: string; status: OrderStatus }> {
  if (!isUuid(id))
    return { message: 'Sifariş ID-si UUID formatında olmalıdır.' };

  if (
    typeof body !== 'object' ||
    body === null ||
    Array.isArray(body) ||
    !('status' in body) ||
    !isOrderStatus(body.status)
  ) {
    return {
      message:
        'status pending, confirmed, delivered və ya cancelled olmalıdır.',
    };
  }

  return { data: { id, status: body.status } };
}
