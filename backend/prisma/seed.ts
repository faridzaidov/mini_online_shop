import type { Prisma } from '../generated/prisma/client.js';
import { getPrisma } from '../src/shared/prisma.js';

const products: Prisma.ProductCreateManyInput[] = [
  {
    id: '714dbbaa-458b-464a-9e6e-cf44a1ab8625',
    name: 'Simsiz klaviatura',
    description: 'Yığcam Bluetooth klaviatura.',
    price: '49.90',
    stock: 12,
    category: 'Elektronika',
    imageUrl: 'https://mini-online-market.netlify.app/products/keyboard.webp',
  },
  {
    id: '2609f9de-e7e6-444d-905b-5d0519cbb2c0',
    name: 'Keramika fincan',
    description: '350 ml keramika fincan.',
    price: '12.50',
    stock: 8,
    category: 'Ev və mətbəx',
    imageUrl: 'https://mini-online-market.netlify.app/products/mug.webp',
  },
  {
    id: 'a318f5cc-0496-4b74-9fb5-3d67d104c9ec',
    name: 'A5 qeyd dəftəri',
    price: '6.75',
    stock: 0,
    category: 'Dəftərxana',
    imageUrl: 'https://mini-online-market.netlify.app/products/notebook.webp',
  },
];

const prisma = getPrisma();

try {
  const { count } = await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });
  console.log(`Əlavə olunan məhsul sayı: ${count}`);
} finally {
  await prisma.$disconnect();
}
