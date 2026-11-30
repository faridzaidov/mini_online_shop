import { Router } from 'express';
import { requireAdmin, requireAuth } from '../auth/auth.middleware.js';
import { getStatistics } from './statistics.controller.js';

export const adminRouter = Router();

adminRouter.get('/statistics', requireAuth, requireAdmin, getStatistics);
