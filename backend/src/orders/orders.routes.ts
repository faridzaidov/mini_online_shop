import { json, Router } from 'express';
import { requireAdmin, requireAuth } from '../auth/auth.middleware.js';
import { getOrders, patchOrderStatus } from './admin-orders.controller.js';
import { getMyOrders, postOrder } from './orders.controller.js';

export const ordersRouter = Router();
const adminOnly = [requireAuth, requireAdmin];
const parseJson = json();

ordersRouter.post('/', requireAuth, parseJson, postOrder);
ordersRouter.get('/my', requireAuth, getMyOrders);
ordersRouter.get('/', adminOnly, getOrders);
ordersRouter.patch('/:id/status', adminOnly, parseJson, patchOrderStatus);
