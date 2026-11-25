import type { Request, Response } from 'express';
import { findProduct, listProducts } from './products.service.js';

const listParameters = new Set(['q', 'category', 'page', 'pageSize']);
const uuidPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function isQueryText(value: unknown): value is string | undefined {
  return (
    value === undefined ||
    (typeof value === 'string' && value.trim() !== '' && !value.includes('\0'))
  );
}

function parsePositiveInteger(value: unknown, defaultValue: number) {
  if (value === undefined) return defaultValue;
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;

  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? number : null;
}

export async function getProducts(request: Request, response: Response) {
  const query = request.query;
  const { q, category } = query;

  if (Object.keys(query).some((key) => !listParameters.has(key))) {
    response.status(400).json({
      message: 'Yalnız q, category, page və pageSize parametrləri dəstəklənir.',
    });
    return;
  }

  if (!isQueryText(q) || !isQueryText(category)) {
    response.status(400).json({
      message: 'q və category boş olmayan tək mətn dəyəri olmalıdır.',
    });
    return;
  }

  const page = parsePositiveInteger(query.page, 1);
  const pageSize = parsePositiveInteger(query.pageSize, 12);

  if (pageSize === null || pageSize > 100) {
    response
      .status(400)
      .json({ message: 'pageSize 1–100 aralığında tam ədəd olmalıdır.' });
    return;
  }

  if (page === null || !Number.isSafeInteger((page - 1) * pageSize)) {
    response.status(400).json({
      message: 'page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.',
    });
    return;
  }

  response.json(await listProducts({ q: q?.trim(), category, page, pageSize }));
}

export async function getProduct(
  request: Request<{ id: string }>,
  response: Response,
) {
  const { id } = request.params;

  if (!uuidPattern.test(id)) {
    response
      .status(400)
      .json({ message: 'Məhsul ID-si UUID formatında olmalıdır.' });
    return;
  }

  const product = await findProduct(id);
  if (!product) {
    response.status(404).json({ message: 'Məhsul tapılmadı.' });
    return;
  }

  response.json(product);
}
