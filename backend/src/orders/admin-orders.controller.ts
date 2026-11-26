import type { Request, Response } from 'express';
import { listOrders, updateOrderStatus } from './admin-orders.service.js';
import {
  validateAdminOrderList,
  validateOrderStatusUpdate,
} from './admin-orders.validation.js';
import { OrderProductError } from './orders.service.js';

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

  try {
    const order = await updateOrderStatus(input.data.id, input.data.status);
    if (!order) {
      response.status(404).json({ message: 'Sifariş tapılmadı.' });
      return;
    }

    response.json({ order });
  } catch (error) {
    if (error instanceof OrderProductError) {
      response
        .status(error.status)
        .json({ message: error.message, productId: error.productId });
      return;
    }

    throw error;
  }
}
