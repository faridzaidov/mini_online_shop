import type { Request, Response } from 'express';
import type { AuthLocals } from '../auth/auth.middleware.js';
import {
  createOrder,
  listMyOrders,
  OrderProductError,
} from './orders.service.js';
import { validateOrder } from './orders.validation.js';

export async function postOrder(
  request: Request,
  response: Response<unknown, Required<AuthLocals>>,
) {
  const input = validateOrder(request.body);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  try {
    const order = await createOrder(response.locals.user.id, input.data);
    response.status(201).json({ order });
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

export async function getMyOrders(
  _request: Request,
  response: Response<unknown, Required<AuthLocals>>,
) {
  const orders = await listMyOrders(response.locals.user.id);
  response.json({ orders });
}
