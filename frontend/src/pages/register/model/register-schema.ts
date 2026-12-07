import { z } from 'zod';
import {
  emailField,
  registrationPasswordField,
} from '../../../shared/auth/auth-fields';

export const registerSchema = z
  .object({
    name: z.string().refine((value) => {
      const name = value.trim();
      return name !== '' && [...name].length <= 100 && !name.includes('\0');
    }, 'Ad 1–100 simvol olmalıdır.'),
    email: emailField,
    password: registrationPasswordField,
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Şifrələr eyni olmalıdır.',
  });

export type RegisterValues = z.infer<typeof registerSchema>;
