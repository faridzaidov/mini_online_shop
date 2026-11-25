import { Prisma } from '../../generated/prisma/client.js';
import { getPrisma } from '../shared/prisma.js';
import {
  dummyPasswordHash,
  hashPassword,
  verifyPassword,
} from './auth.password.js';
import { signAccessToken } from './auth.token.js';
import type { LoginInput, RegistrationInput } from './auth.validation.js';

const publicUser = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export async function registerUser({
  name,
  email,
  password,
}: RegistrationInput) {
  const passwordHash = await hashPassword(password);

  try {
    return await getPrisma().user.create({
      data: { name, email, passwordHash, role: 'USER' },
      select: publicUser,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return null;
    }

    throw error;
  }
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await getPrisma().user.findUnique({
    where: { email },
    select: { ...publicUser, passwordHash: true },
  });

  if (!user) {
    await verifyPassword(password, dummyPasswordHash);
    return null;
  }

  const { passwordHash, ...profile } = user;
  if (!(await verifyPassword(password, passwordHash))) return null;

  return { token: await signAccessToken(profile.id), user: profile };
}

export function getAuthIdentity(id: string) {
  return getPrisma().user.findUnique({
    where: { id },
    select: { id: true, role: true },
  });
}
