import type { NextFunction, Request, Response } from 'express';
import {
  createProduct,
  deleteProduct,
  findProduct,
  listProducts,
  updateProduct,
} from './products.service.js';
import {
  isProductId,
  validateProduct,
  validateProductList,
} from './products.validation.js';

type ProductRequest = Request<{ id: string }>;

function productNotFound(response: Response) {
  response.status(404).json({ message: 'Məhsul tapılmadı.' });
}

export function checkProductId(
  request: ProductRequest,
  response: Response,
  next: NextFunction,
) {
  if (!isProductId(request.params.id)) {
    response
      .status(400)
      .json({ message: 'Məhsul ID-si UUID formatında olmalıdır.' });
    return;
  }

  next();
}

export async function getProducts(request: Request, response: Response) {
  const input = validateProductList(request.query);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  response.json(await listProducts(input.data));
}

export async function getProduct(request: ProductRequest, response: Response) {
  const product = await findProduct(request.params.id);
  if (!product) {
    productNotFound(response);
    return;
  }

  response.json(product);
}

export async function postProduct(request: Request, response: Response) {
  const input = validateProduct(request.body);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  response.status(201).json(await createProduct(input.data));
}

export async function putProduct(request: ProductRequest, response: Response) {
  const input = validateProduct(request.body);
  if ('message' in input) {
    response.status(400).json({ message: input.message });
    return;
  }

  const product = await updateProduct(request.params.id, input.data);
  if (!product) {
    productNotFound(response);
    return;
  }

  response.json(product);
}

export async function removeProduct(
  request: ProductRequest,
  response: Response,
) {
  if (!(await deleteProduct(request.params.id))) {
    productNotFound(response);
    return;
  }

  response.status(204).end();
}
