import { apiRequest } from '../../../shared/api/api-client';
import type { AuthUser } from '../../../shared/auth/auth-types';
import type { RegisterValues } from '../model/register-schema';

export function register({ name, email, password }: RegisterValues) {
  return apiRequest<{ user: AuthUser }>('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
}
