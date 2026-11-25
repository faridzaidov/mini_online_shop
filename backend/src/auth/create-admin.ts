import { getPrisma } from '../shared/prisma.js';
import { hashPassword } from './auth.password.js';
import { validateRegistration } from './auth.validation.js';

async function createAdmin() {
  const input = validateRegistration({
    name: process.env.ADMIN_NAME ?? 'Admin',
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  });

  if (!input.data) {
    console.error(
      `ADMIN_EMAIL, ADMIN_PASSWORD və varsa ADMIN_NAME dəyərlərini yoxlayın. ${input.message}`,
    );
    process.exitCode = 1;
    return;
  }

  const { name, email, password } = input.data;
  const prisma = getPrisma();

  try {
    const { count } = await prisma.user.createMany({
      data: {
        name,
        email,
        passwordHash: await hashPassword(password),
        role: 'ADMIN',
      },
      skipDuplicates: true,
    });

    if (!count) {
      console.error('Bu email ilə hesab artıq mövcuddur.');
      process.exitCode = 1;
      return;
    }

    console.log('ADMIN hesabı yaradıldı.');
  } finally {
    await prisma.$disconnect();
  }
}

try {
  await createAdmin();
} catch {
  console.error(
    'ADMIN hesabı yaradıla bilmədi. Verilənlər bazası bağlantısını və migrasiyaları yoxlayın.',
  );
  process.exitCode = 1;
}
