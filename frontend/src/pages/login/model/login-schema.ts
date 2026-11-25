import { z } from 'zod';
import { emailField, passwordField } from '../../../shared/auth/auth-fields';

export const loginSchema = z.object({
  email: emailField,
  password: passwordField,
});
export type LoginValues = z.infer<typeof loginSchema>;
