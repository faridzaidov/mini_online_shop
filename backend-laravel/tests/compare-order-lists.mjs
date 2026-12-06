import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../backend/generated/prisma/client.js';

const rawUrl = process.env.TEST_DATABASE_URL;
assert.ok(
    rawUrl,
    'TEST_DATABASE_URL ayrıca lokal test bazasını göstərməlidir.',
);
const url = new URL(rawUrl);
assert.ok(['127.0.0.1', 'localhost', '::1'].includes(url.hostname));
assert.equal(
    decodeURIComponent(url.pathname.slice(1)),
    'mini_store_laravel_test',
);
const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: rawUrl }),
});
const secret = randomBytes(32).toString('hex');
const runId = randomUUID();
const productId = randomUUID();
const userIds = [];
const servers = [];
let verified = false;

async function freePort() {
    const socket = net.createServer();
    socket.listen(0, '127.0.0.1');
    await once(socket, 'listening');
    const port = socket.address().port;
    socket.close();
    await once(socket, 'close');
    return port;
}

async function start(command, args, cwd, env) {
    const port = await freePort();
    const child = spawn(command, args(port), {
        cwd,
        env: { ...process.env, ...env, PORT: String(port) },
        stdio: 'ignore',
    });
    servers.push(child);
    const base = `http://127.0.0.1:${port}`;
    for (let attempt = 0; attempt < 50; attempt++) {
        if (child.exitCode !== null) throw new Error('Server başlamadı.');
        try {
            if ((await fetch(`${base}/api/health`)).ok) return base;
        } catch {
            // Server hələ hazır deyil.
        }
        await delay(100);
    }
    throw new Error('Server vaxtında başlamadı.');
}

function token(userId) {
    const encode = (value) =>
        Buffer.from(JSON.stringify(value)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
        sub: userId,
        iss: 'mini-onlayn-magaza',
        aud: 'mini-onlayn-magaza-api',
        iat: now,
        exp: now + 3600,
    })}`;
    return `${unsigned}.${createHmac('sha256', secret).update(unsigned).digest('base64url')}`;
}

async function get(base, path, bearer) {
    const response = await fetch(`${base}${path}`, {
        headers: bearer ? { authorization: `Bearer ${bearer}` } : {},
    });
    return { status: response.status, body: await response.json() };
}

try {
    const [{ current_database: actual }] =
        await prisma.$queryRaw`SELECT current_database()`;
    assert.equal(actual, 'mini_store_laravel_test');
    await prisma.order.count();
    verified = true;

    for (const [name, role] of [
        ['alice', 'USER'],
        ['bob', 'USER'],
        ['empty', 'USER'],
        ['admin', 'ADMIN'],
    ]) {
        const id = randomUUID();
        await prisma.user.create({
            data: {
                id,
                name,
                email: `${name}-${runId}@example.com`,
                passwordHash: 'test-only',
                role,
            },
        });
        userIds.push(id);
    }
    await prisma.product.create({
        data: {
            id: productId,
            name: 'Old product',
            price: '49.90',
            stock: 1,
            category: 'test',
            imageUrl: 'https://example.com/old.png',
        },
    });
    const dates = ['2026-01-01T12:00:00Z', '2026-01-02T12:00:00Z'];
    for (const [owner, status, price, date] of [
        [0, 'pending', '49.90', dates[0]],
        [0, 'confirmed', '12.30', dates[1]],
        [1, 'pending', '10.00', dates[1]],
    ]) {
        await prisma.order.create({
            data: {
                userId: userIds[owner],
                name: 'Buyer',
                phone: '+994501234567',
                address: 'Street',
                totalPrice: price,
                status,
                createdAt: new Date(date),
                items: {
                    create: [
                        {
                            productId,
                            productName: 'Old product',
                            imageUrl: 'https://example.com/old.png',
                            quantity: 1,
                            unitPrice: price,
                        },
                    ],
                },
            },
        });
    }
    await prisma.product.delete({ where: { id: productId } });

    const laravel = await start(
        '/opt/homebrew/opt/php@8.5/bin/php',
        (port) => [
            '-S',
            `127.0.0.1:${port}`,
            '-t',
            'public',
            'public/index.php',
        ],
        new URL('..', import.meta.url),
        {
            DB_CONNECTION: 'pgsql',
            DB_HOST: '127.0.0.1',
            DB_DATABASE: 'mini_store_laravel_test',
            DB_URL: '',
            JWT_SECRET: secret,
            APP_ENV: 'testing',
        },
    );
    const express = await start(
        process.execPath,
        () => ['--import', 'tsx', 'src/index.ts'],
        new URL('../../backend/', import.meta.url),
        {
            DATABASE_URL: rawUrl,
            JWT_SECRET: secret,
            RENDER: '',
        },
    );

    const cases = [
        ['/api/orders/my', token(userIds[0])],
        ['/api/orders/my', token(userIds[1])],
        ['/api/orders/my', token(userIds[2])],
        ['/api/orders/my', null],
        ['/api/orders', token(userIds[3])],
        [
            '/api/orders?status=pending&page=2&pageSize=1&sortBy=totalPrice&sortOrder=desc',
            token(userIds[3]),
        ],
        ['/api/orders?status=cancelled', token(userIds[3])],
        ['/api/orders?status=bad', token(userIds[3])],
        ['/api/orders?status=pending&status=confirmed', token(userIds[3])],
        ['/api/orders?page=0', token(userIds[3])],
        ['/api/orders', token(userIds[0])],
        ['/api/orders', null],
    ];
    for (const [path, bearer] of cases) {
        assert.deepEqual(
            await get(laravel, path, bearer),
            await get(express, path, bearer),
            path,
        );
    }
    console.log(
        `Express/Laravel order list parity: ${cases.length} cases passed`,
    );
} finally {
    for (const server of servers) server.kill();
    if (verified) {
        await prisma.orderItem.deleteMany({
            where: { order: { userId: { in: userIds } } },
        });
        await prisma.order.deleteMany({ where: { userId: { in: userIds } } });
        await prisma.product.deleteMany({ where: { id: productId } });
        await prisma.user.deleteMany({ where: { id: { in: userIds } } });
    }
    await prisma.$disconnect();
}
