import { z } from 'zod';

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(
      (name) => name !== '' && [...name].length <= 100 && !name.includes('\0'),
      'Alıcının adı 1–100 simvol olmalıdır.',
    ),
  phone: z
    .string()
    .trim()
    .refine((phone) => {
      const digits = phone.replace(/\D/g, '');
      return (
        phone.length <= 32 &&
        /^\+?[\d ()-]+$/.test(phone) &&
        digits.length >= 7 &&
        digits.length <= 15
      );
    }, 'Telefon nömrəsində 7–15 rəqəm olmalıdır.'),
  address: z
    .string()
    .trim()
    .refine(
      (address) => address !== '' && !address.includes('\0'),
      'Ünvan boş ola bilməz.',
    ),
});

export type CheckoutValues = z.infer<typeof checkoutSchema>;
