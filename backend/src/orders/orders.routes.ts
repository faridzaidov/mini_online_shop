import { json, Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { getMyOrders, postOrder } from './orders.controller.js';

export const ordersRouter = Router();

ordersRouter.post('/', requireAuth, json(), postOrder);
ordersRouter.get('/my', requireAuth, getMyOrders);
