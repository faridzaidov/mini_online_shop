import { z } from 'zod';

const emailPattern =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export const emailField = z.string().refine((value) => {
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !emailPattern.test(email)) return false;

  const [localPart] = email.split('@');
  return (
    localPart.length <= 64 &&
    !localPart.startsWith('.') &&
    !localPart.endsWith('.') &&
    !localPart.includes('..')
  );
}, 'Düzgün email ünvanı daxil edin.');

export const passwordField = z.string().refine((value) => {
  const length = [...value].length;
  return (
    length >= 8 && length <= 128 && value.trim() !== '' && !value.includes('\0')
  );
}, 'Şifrə 8–128 simvol olmalıdır.');

export const registrationPasswordField = passwordField.refine(
  (value) => !/\s/u.test(value),
  'Şifrədə boşluq ola bilməz',
);
