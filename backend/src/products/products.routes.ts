import { json, Router } from 'express';
import { requireAdmin, requireAuth } from '../auth/auth.middleware.js';
import {
  checkProductId,
  getProduct,
  getProducts,
  postProduct,
  putProduct,
  removeProduct,
} from './products.controller.js';

export const productsRouter = Router();
const adminOnly = [requireAuth, requireAdmin];
const parseJson = json();

productsRouter.get('/', getProducts);
productsRouter.get('/:id', checkProductId, getProduct);
productsRouter.post('/', adminOnly, parseJson, postProduct);
productsRouter.put('/:id', adminOnly, checkProductId, parseJson, putProduct);
productsRouter.delete('/:id', adminOnly, checkProductId, removeProduct);
