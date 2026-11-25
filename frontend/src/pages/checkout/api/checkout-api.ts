import { apiRequest } from '../../../shared/api/api-client';
import type { CreatedOrder, OrderInput } from '../model/checkout-types';

export function createOrder(order: OrderInput) {
  return apiRequest<{ order: CreatedOrder }>('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
    requiresAuth: true,
    expectedStatus: 201,
  });
}
