import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../generated/prisma/client.js';

const products: Prisma.ProductCreateManyInput[] = [
  {
    id: '714dbbaa-458b-464a-9e6e-cf44a1ab8625',
    name: 'Simsiz klaviatura',
    description: 'Yığcam Bluetooth klaviatura.',
    price: '49.90',
    stock: 12,
    category: 'Elektronika',
    imageUrl: 'https://placehold.co/600x400?text=Klaviatura',
  },
  {
    id: '2609f9de-e7e6-444d-905b-5d0519cbb2c0',
    name: 'Keramika fincan',
    description: '350 ml keramika fincan.',
    price: '12.50',
    stock: 8,
    category: 'Ev və mətbəx',
    imageUrl: 'https://placehold.co/600x400?text=Fincan',
  },
  {
    id: 'a318f5cc-0496-4b74-9fb5-3d67d104c9ec',
    name: 'A5 qeyd dəftəri',
    price: '6.75',
    stock: 0,
    category: 'Dəftərxana',
    imageUrl: 'https://placehold.co/600x400?text=Defter',
  },
];

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL təyin edilməyib.');
}

const schema =
  new URL(connectionString).searchParams.get('schema') ?? undefined;
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }, { schema }),
});

try {
  const { count } = await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });
  console.log(`Əlavə olunan məhsul sayı: ${count}`);
} finally {
  await prisma.$disconnect();
}
