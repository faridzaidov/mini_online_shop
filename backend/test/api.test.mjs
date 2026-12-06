import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { after, before, test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const rawUrl = process.env.TEST_DATABASE_URL;
assert.ok(
  rawUrl,
  'TEST_DATABASE_URL ayrıca lokal PostgreSQL test bazasını göstərməlidir.',
);
const url = new URL(rawUrl);
const database = decodeURIComponent(url.pathname.slice(1));
assert.ok(
  ['localhost', '127.0.0.1', '::1'].includes(url.hostname),
  'Test bazası lokal olmalıdır.',
);
assert.match(database, /_test$/, 'Test bazasının adı _test ilə bitməlidir.');
assert.notEqual(database, 'mini_store');
assert.ok(['postgres:', 'postgresql:'].includes(url.protocol));

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: rawUrl }),
});
let server;
let baseUrl;
const runId = randomUUID().slice(0, 8);
const productIds = [];
const userIds = [];
let userToken;
let adminToken;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { 'content-type': 'application/json', ...options.headers },
  });
  return { status: response.status, body: await response.json() };
}

function post(path, body, token) {
  return request(path, {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(body),
  });
}

async function freePort() {
  const socket = net.createServer();
  socket.listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const port = socket.address().port;
  socket.close();
  await once(socket, 'close');
  return port;
}

before(async () => {
  const [{ current_database: actual }] =
    await prisma.$queryRaw`SELECT current_database()`;
  assert.equal(actual, database, 'Bağlantı gözlənilən test bazasına getmir.');
  await prisma.product.count(); // Miqrasiyalar yoxdursa, yazan sınaqlardan əvvəl dayan.

  const port = await freePort();
  baseUrl = `http://127.0.0.1:${port}`;
  server = spawn(process.execPath, ['--import', 'tsx', 'src/index.ts'], {
    cwd: new URL('..', import.meta.url),
    env: {
      ...process.env,
      DATABASE_URL: rawUrl,
      JWT_SECRET: 'integration-test-only-secret-at-least-32-bytes',
      PORT: String(port),
      RENDER: '',
    },
    stdio: 'ignore',
  });
  for (let attempt = 0; attempt < 50; attempt++) {
    if (server.exitCode !== null)
      throw new Error('Backend test serveri başlamadı.');
    try {
      const response = await fetch(`${baseUrl}/api/health`);
      if (response.ok) return;
    } catch {
      // Server hələ dinləmir.
    }
    await delay(100);
  }
  throw new Error('Backend test serveri vaxtında başlamadı.');
});

after(async () => {
  if (server && server.exitCode === null) {
    server.kill();
    await once(server, 'exit');
  }
  if (userIds.length) {
    await prisma.orderItem.deleteMany({
      where: { order: { userId: { in: userIds } } },
    });
    await prisma.order.deleteMany({ where: { userId: { in: userIds } } });
    await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  }
  if (productIds.length)
    await prisma.product.deleteMany({ where: { id: { in: productIds } } });
  await prisma.$disconnect();
});

test('kataloq axtarış, filtr və səhifələmə formatını saxlayır', async () => {
  for (const [price, stock] of [
    ['10.25', 3],
    ['20.50', 2],
    ['30.75', 1],
  ]) {
    const product = await prisma.product.create({
      data: {
        name: `Integration ${runId} ${price}`,
        category: `integration-${runId}`,
        imageUrl: 'https://example.com/product.png',
        price,
        stock,
      },
    });
    productIds.push(product.id);
  }

  const query = new URLSearchParams({
    q: `Integration ${runId}`,
    category: `integration-${runId}`,
    minPrice: '10',
    maxPrice: '25',
    page: '2',
    pageSize: '1',
    sortBy: 'price',
    sortOrder: 'asc',
  });
  const { status, body } = await request(`/api/products?${query}`);
  assert.equal(status, 200);
  assert.equal(body.total, 2);
  assert.equal(body.page, 2);
  assert.equal(body.pageSize, 1);
  assert.ok(body.categories.includes(`integration-${runId}`));
  assert.equal(body.items.length, 1);
  assert.equal(body.items[0].id, productIds[1]);
  assert.equal(body.items[0].price, '20.50');
  assert.equal(typeof body.items[0].price, 'string');
});

test('qeydiyyat, giriş və admin icazəsi', async () => {
  for (const role of ['USER', 'ADMIN']) {
    const email = `${role.toLowerCase()}-${runId}@example.com`;
    const password = 'integration-password-123';
    const registered = await post('/api/auth/register', {
      name: role,
      email,
      password,
    });
    assert.equal(registered.status, 201);
    assert.equal(registered.body.user.role, 'USER');
    userIds.push(registered.body.user.id);
    if (role === 'ADMIN') {
      await prisma.user.update({
        where: { id: registered.body.user.id },
        data: { role },
      });
    }
    const login = await post('/api/auth/login', { email, password });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);
    if (role === 'USER') {
      userToken = login.body.token;
      const wrong = await post('/api/auth/login', {
        email,
        password: 'wrong-password-123',
      });
      assert.equal(wrong.status, 401);
      const forbidden = await request('/api/orders', {
        headers: { authorization: `Bearer ${userToken}` },
      });
      assert.equal(forbidden.status, 403);
    } else {
      adminToken = login.body.token;
    }
  }
});

test('sifariş məbləği baza qiymətidir və son vahidi yalnız bir sifariş alır', async () => {
  const order = await post(
    '/api/orders',
    {
      name: 'Test Buyer',
      phone: '+994501234567',
      address: 'Test street',
      totalPrice: '0.01',
      items: [{ productId: productIds[0], quantity: 2 }],
    },
    userToken,
  );
  assert.equal(order.status, 201);
  assert.equal(order.body.order.totalPrice, '20.50');
  assert.equal(order.body.order.items[0].unitPrice, '10.25');

  const body = {
    name: 'Test Buyer',
    phone: '+994501234567',
    address: 'Test street',
    items: [{ productId: productIds[2], quantity: 1 }],
  };
  const attempts = await Promise.all([
    post('/api/orders', body, userToken),
    post('/api/orders', body, userToken),
  ]);
  assert.deepEqual(attempts.map(({ status }) => status).sort(), [201, 409]);
  assert.equal(
    (await prisma.product.findUniqueOrThrow({ where: { id: productIds[2] } }))
      .stock,
    0,
  );
});

test('ləğv stoku bir dəfə qaytarır', async () => {
  const {
    body: { orders },
  } = await request('/api/orders/my', {
    headers: { authorization: `Bearer ${userToken}` },
  });
  const order = orders.find(({ items }) =>
    items.some(({ productId }) => productId === productIds[0]),
  );
  assert.ok(order);
  const cancel = () =>
    request(`/api/orders/${order.id}/status`, {
      method: 'PATCH',
      headers: { authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ status: 'cancelled' }),
    });
  assert.equal((await cancel()).status, 200);
  assert.equal(
    (await prisma.product.findUniqueOrThrow({ where: { id: productIds[0] } }))
      .stock,
    3,
  );
  assert.equal((await cancel()).status, 200);
  assert.equal(
    (await prisma.product.findUniqueOrThrow({ where: { id: productIds[0] } }))
      .stock,
    3,
  );
});
