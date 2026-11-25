import { apiRequest } from '../../../shared/api/api-client';
import type { AuthSession } from '../../../shared/auth/auth-types';
import type { LoginValues } from '../model/login-schema';

export function login(values: LoginValues) {
  return apiRequest<AuthSession>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(values),
  });
}
