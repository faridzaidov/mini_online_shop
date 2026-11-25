export interface LoginInput {
  email: string;
  password: string;
}

export interface RegistrationInput extends LoginInput {
  name: string;
}

const emailPattern =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function readBody(body: unknown): Record<string, unknown> {
  if (typeof body === 'object' && body !== null && !Array.isArray(body)) {
    return body as Record<string, unknown>;
  }

  return {};
}

function readEmail(value: unknown) {
  if (typeof value !== 'string') return null;

  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return null;

  const [localPart] = email.split('@');
  if (
    localPart.length > 64 ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    localPart.includes('..')
  ) {
    return null;
  }

  return email;
}

function isPassword(value: unknown): value is string {
  if (typeof value !== 'string' || value.includes('\0') || !value.trim()) {
    return false;
  }

  const length = [...value].length;
  return length >= 8 && length <= 128;
}

export function validateRegistration(body: unknown) {
  const input = readBody(body);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = readEmail(input.email);

  if (!name || [...name].length > 100 || name.includes('\0')) {
    return { message: 'Ad 1–100 simvol olmalıdır.' };
  }

  if (!email) {
    return { message: 'Düzgün email ünvanı daxil edin.' };
  }

  if (!isPassword(input.password)) {
    return { message: 'Şifrə 8–128 simvol olmalıdır.' };
  }

  return {
    data: { name, email, password: input.password } satisfies RegistrationInput,
  };
}

export function validateLogin(body: unknown): LoginInput | null {
  const input = readBody(body);
  const email = readEmail(input.email);
  if (!email || !isPassword(input.password)) return null;

  return { email, password: input.password };
}
