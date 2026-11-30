import type { Request, Response } from 'express';
import { getAdminStatistics } from './statistics.service.js';

export async function getStatistics(_request: Request, response: Response) {
  response.json(await getAdminStatistics());
}
