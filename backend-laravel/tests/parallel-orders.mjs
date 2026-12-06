import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../backend/generated/prisma/client.js';

const rawUrl = process.env.TEST_DATABASE_URL;
assert.ok(rawUrl, 'TEST_DATABASE_URL ayrıca test bazasına yönəlməlidir.');
const url = new URL(rawUrl);
assert.ok(['127.0.0.1', 'localhost', '::1'].includes(url.hostname));
assert.equal(
    decodeURIComponent(url.pathname.slice(1)),
    'mini_store_laravel_test',
);
const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: rawUrl }),
});
const id = randomUUID();
const comparisonId = randomUUID();
const email = `order-${id}@example.com`;
const secret = randomBytes(32).toString('hex');
const servers = [];
let userId;
let verified = false;

try {
    const [{ current_database: actual }] =
        await prisma.$queryRaw`SELECT current_database()`;
    assert.equal(actual, 'mini_store_laravel_test');
    await prisma.order.count();
    verified = true;

    async function freePort() {
        const socket = net.createServer();
        socket.listen(0, '127.0.0.1');
        await once(socket, 'listening');
        const port = socket.address().port;
        socket.close();
        await once(socket, 'close');
        return port;
    }

    const port = await freePort();

    const laravel = spawn(
        '/opt/homebrew/opt/php@8.5/bin/php',
        ['-S', `127.0.0.1:${port}`, '-t', 'public', 'public/index.php'],
        {
            cwd: new URL('..', import.meta.url),
            env: {
                ...process.env,
                PHP_CLI_SERVER_WORKERS: '2',
                APP_ENV: 'testing',
                DB_CONNECTION: 'pgsql',
                DB_HOST: '127.0.0.1',
                DB_DATABASE: 'mini_store_laravel_test',
                DB_URL: '',
                JWT_SECRET: secret,
            },
            stdio: 'ignore',
        },
    );
    servers.push(laravel);
    const base = `http://127.0.0.1:${port}`;
    for (let attempt = 0; attempt < 50; attempt++) {
        if (laravel.exitCode !== null)
            throw new Error('Laravel server başlamadı.');
        try {
            if ((await fetch(`${base}/api/health`)).ok) break;
        } catch {
            // Server hələ hazır deyil.
        }
        if (attempt === 49)
            throw new Error('Laravel server vaxtında başlamadı.');
        await delay(100);
    }

    async function post(target, path, body, token) {
        const response = await fetch(`${target}${path}`, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                ...(token ? { authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(body),
        });
        return { status: response.status, body: await response.json() };
    }

    const password = randomBytes(20).toString('hex');
    const registered = await post(base, '/api/auth/register', {
        name: 'Parallel Buyer',
        email,
        password,
    });
    assert.equal(registered.status, 201);
    userId = registered.body.user.id;
    const login = await post(base, '/api/auth/login', { email, password });
    assert.equal(login.status, 200);
    const token = login.body.token;

    await prisma.product.create({
        data: {
            id,
            name: 'Last unit',
            price: '12.30',
            stock: 1,
            category: 'test',
            imageUrl: 'https://example.com/last.png',
        },
    });
    const body = {
        name: 'Buyer',
        phone: '+994501234567',
        address: 'Street',
        items: [{ productId: id, quantity: 1 }],
    };
    const attempts = await Promise.all([
        post(base, '/api/orders', body, token),
        post(base, '/api/orders', body, token),
    ]);
    assert.deepEqual(
        attempts.map((result) => result.status).sort(),
        [201, 409],
    );
    assert.equal(
        attempts.find((result) => result.status === 201).body.order.totalPrice,
        '12.30',
    );
    assert.deepEqual(attempts.find((result) => result.status === 409).body, {
        message: 'Məhsulun stoku sifariş üçün kifayət etmir.',
        productId: id,
    });
    assert.equal(
        (await prisma.product.findUniqueOrThrow({ where: { id } })).stock,
        0,
    );
    console.log('Parallel HTTP: 201 + 409; stock=0');

    const expressPort = await freePort();
    const express = spawn(
        process.execPath,
        ['--import', 'tsx', 'src/index.ts'],
        {
            cwd: new URL('../../backend/', import.meta.url),
            env: {
                ...process.env,
                DATABASE_URL: rawUrl,
                JWT_SECRET: secret,
                PORT: String(expressPort),
                RENDER: '',
            },
            stdio: 'ignore',
        },
    );
    servers.push(express);
    const expressBase = `http://127.0.0.1:${expressPort}`;
    for (let attempt = 0; attempt < 50; attempt++) {
        if (express.exitCode !== null)
            throw new Error('Express server başlamadı.');
        try {
            if ((await fetch(`${expressBase}/api/health`)).ok) break;
        } catch {
            // Server hələ hazır deyil.
        }
        if (attempt === 49)
            throw new Error('Express server vaxtında başlamadı.');
        await delay(100);
    }
    await prisma.product.create({
        data: {
            id: comparisonId,
            name: 'Comparison',
            price: '49.90',
            stock: 2,
            category: 'test',
            imageUrl: 'https://example.com/compare.png',
        },
    });
    const sameBody = {
        ...body,
        items: [{ productId: comparisonId, quantity: 1 }],
    };
    const fromLaravel = await post(base, '/api/orders', sameBody, token);
    const fromExpress = await post(expressBase, '/api/orders', sameBody, token);
    assert.equal(fromLaravel.status, 201);
    assert.equal(fromExpress.status, 201);
    const comparable = ({ order }) => ({
        ...order,
        id: '<uuid>',
        createdAt: '<time>',
        items: order.items.map((item) => ({ ...item, id: '<uuid>' })),
    });
    assert.deepEqual(
        comparable(fromLaravel.body),
        comparable(fromExpress.body),
    );
    assert.deepEqual(
        (await post(base, '/api/orders', sameBody, token)).body,
        (await post(expressBase, '/api/orders', sameBody, token)).body,
    );
    console.log('Express/Laravel: 201 JSON fields and 409 response match');
} finally {
    for (const server of servers) server.kill();
    if (verified && userId) {
        await prisma.orderItem.deleteMany({ where: { order: { userId } } });
        await prisma.order.deleteMany({ where: { userId } });
    }
    if (verified) {
        await prisma.product.deleteMany({ where: { id } });
        await prisma.product.deleteMany({ where: { id: comparisonId } });
        if (userId) await prisma.user.deleteMany({ where: { id: userId } });
    }
    await prisma.$disconnect();
}
