import type { NextFunction, Request, Response } from 'express';
import type { Role } from '../../generated/prisma/client.js';
import { getAuthIdentity } from './auth.service.js';
import { verifyAccessToken } from './auth.token.js';

export interface AuthLocals {
  user?: { id: string; role: Role };
}

function unauthorized(response: Response<unknown, AuthLocals>) {
  response
    .set('WWW-Authenticate', 'Bearer')
    .status(401)
    .json({ message: 'Etibarlı giriş tokeni tələb olunur.' });
}

export async function requireAuth(
  request: Request,
  response: Response<unknown, AuthLocals>,
  next: NextFunction,
) {
  const token = request.get('Authorization')?.match(/^Bearer +(\S+)$/i)?.[1];
  const id = token ? await verifyAccessToken(token) : null;
  const user = id ? await getAuthIdentity(id) : null;

  if (!user) {
    unauthorized(response);
    return;
  }

  response.locals.user = user;
  next();
}

export function requireAdmin(
  _request: Request,
  response: Response<unknown, AuthLocals>,
  next: NextFunction,
) {
  const { user } = response.locals;
  if (!user) {
    unauthorized(response);
    return;
  }

  if (user.role !== 'ADMIN') {
    response
      .status(403)
      .json({ message: 'Bu əməliyyat üçün ADMIN rolu tələb olunur.' });
    return;
  }

  next();
}
