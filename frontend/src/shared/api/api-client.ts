import { useAuthStore } from '../auth/auth-store';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface ApiOptions extends RequestInit {
  requiresAuth?: boolean;
  expectedStatus?: number;
}

export async function apiRequest<T>(
  path: `/api/${string}`,
  options: ApiOptions = {},
): Promise<T> {
  const { requiresAuth, expectedStatus, ...init } = options;
  const token = useAuthStore.getState().session?.token;
  const headers = new Headers(init.headers);
  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  if (response.ok) {
    if (expectedStatus !== undefined && response.status !== expectedStatus) {
      throw new ApiError(response.status, 'Server gözlənilməz cavab qaytardı.');
    }
    if (response.status === 204) return undefined as T;
    return response.json() as Promise<T>;
  }

  const auth = useAuthStore.getState();
  if (
    response.status === 401 &&
    requiresAuth &&
    token &&
    auth.session?.token === token
  ) {
    auth.clearSession();
    window.location.replace('/login');
  }

  const body: unknown = await response.json().catch(() => null);
  const message =
    body &&
    typeof body === 'object' &&
    'message' in body &&
    typeof body.message === 'string'
      ? body.message
      : 'Sorğunu icra etmək mümkün olmadı.';
  throw new ApiError(response.status, message);
}
