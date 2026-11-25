import type { Request, Response } from 'express';
import { listOrders, updateOrderStatus } from './admin-orders.service.js';
import {
  validateAdminOrderList,
  validateOrderStatusUpdate,
} from './admin-orders.validation.js';

export async function getOrders(request: Request, response: Response) {
  const input = validateAdminOrderList(request.query);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  response.json(await listOrders(input.data));
}

export async function patchOrderStatus(
  request: Request<{ id: string }>,
  response: Response,
) {
  const input = validateOrderStatusUpdate(request.params.id, request.body);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  const order = await updateOrderStatus(input.data.id, input.data.status);
  if (!order) {
    response.status(404).json({ message: 'Sifariş tapılmadı.' });
    return;
  }

  response.json({ order });
}
