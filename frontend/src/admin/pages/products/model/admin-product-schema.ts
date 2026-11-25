import { z } from 'zod';

export const adminProductSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(
      (name) => name !== '' && [...name].length <= 100 && !name.includes('\0'),
      'Məhsul adı 1–100 simvol olmalıdır.',
    ),
  price: z
    .string()
    .trim()
    .refine(
      (price) => /^\d{1,10}(?:\.\d{1,2})?$/.test(price) && Number(price) > 0,
      'Müsbət qiymət daxil edin. Tam hissədə ən çox 10, onluq hissədə 2 rəqəm ola bilər.',
    ),
  stock: z
    .string()
    .trim()
    .refine(
      (stock) => /^\d+$/.test(stock) && Number(stock) <= 2_147_483_647,
      'Stok 0–2147483647 aralığında tam ədəd olmalıdır.',
    )
    .transform(Number),
  category: z
    .string()
    .trim()
    .refine(
      (category) => category !== '' && !category.includes('\0'),
      'Kateqoriya boş ola bilməz.',
    ),
  description: z
    .string()
    .refine(
      (description) => !description.includes('\0'),
      'Təsvir düzgün mətn olmalıdır.',
    )
    .transform((description) => description || null),
  imageUrl: z
    .string()
    .trim()
    .refine((value) => {
      if (!/^https?:\/\//i.test(value) || /\s|\0/.test(value)) return false;
      try {
        const { protocol, username, password } = new URL(value);
        return (
          (protocol === 'http:' || protocol === 'https:') &&
          !username &&
          !password
        );
      } catch {
        return false;
      }
    }, 'Şəkil linki düzgün HTTP və ya HTTPS ünvanı olmalıdır.'),
});

export type AdminProductFormValues = z.input<typeof adminProductSchema>;
