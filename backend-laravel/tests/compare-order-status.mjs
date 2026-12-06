import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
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
const secret = randomBytes(32).toString('hex');
const userId = randomUUID();
const adminId = randomUUID();
const productId = randomUUID();
const deletedProductId = randomUUID();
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

function token(id) {
    const encode = (value) =>
        Buffer.from(JSON.stringify(value)).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({
        sub: id,
        iss: 'mini-onlayn-magaza',
        aud: 'mini-onlayn-magaza-api',
        iat: now,
        exp: now + 3600,
    })}`;
    return `${unsigned}.${createHmac('sha256', secret).update(unsigned).digest('base64url')}`;
}

async function patch(base, id, status, bearer) {
    const response = await fetch(`${base}/api/orders/${id}/status`, {
        method: 'PATCH',
        headers: {
            'content-type': 'application/json',
            ...(bearer ? { authorization: `Bearer ${bearer}` } : {}),
        },
        body: JSON.stringify({ status }),
    });
    return { status: response.status, body: await response.json() };
}

try {
    const [{ current_database: actual }] =
        await prisma.$queryRaw`SELECT current_database()`;
    assert.equal(actual, 'mini_store_laravel_test');
    await prisma.order.count();
    verified = true;
    await prisma.user.createMany({
        data: [
            {
                id: userId,
                name: 'Buyer',
                email: `${userId}@example.com`,
                passwordHash: 'test-only',
                role: 'USER',
            },
            {
                id: adminId,
                name: 'Admin',
                email: `${adminId}@example.com`,
                passwordHash: 'test-only',
                role: 'ADMIN',
            },
        ],
    });
    await prisma.product.createMany({
        data: [
            {
                id: productId,
                name: 'Stocked',
                price: '49.90',
                stock: 1,
                category: 'test',
                imageUrl: 'https://example.com/x.png',
            },
            {
                id: deletedProductId,
                name: 'Deleted',
                price: '10.00',
                stock: 0,
                category: 'test',
                imageUrl: 'https://example.com/y.png',
            },
        ],
    });
    const createOrder = (id) =>
        prisma.order.create({
            data: {
                userId,
                name: 'Buyer',
                phone: '+994501234567',
                address: 'Street',
                totalPrice: '99.80',
                items: {
                    create: [
                        {
                            productId: id,
                            productName: 'Snapshot',
                            quantity: 2,
                            unitPrice: '49.90',
                        },
                    ],
                },
            },
        });
    const order = await createOrder(productId);
    const deletedOrder = await createOrder(deletedProductId);
    await prisma.product.delete({ where: { id: deletedProductId } });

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
            PHP_CLI_SERVER_WORKERS: '2',
            APP_ENV: 'testing',
            DB_CONNECTION: 'pgsql',
            DB_HOST: '127.0.0.1',
            DB_DATABASE: 'mini_store_laravel_test',
            DB_URL: '',
            JWT_SECRET: secret,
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
    const admin = token(adminId);

    const concurrent = await Promise.all([
        patch(laravel, order.id, 'cancelled', admin),
        patch(laravel, order.id, 'cancelled', admin),
    ]);
    assert.deepEqual(
        concurrent.map(({ status }) => status),
        [200, 200],
    );
    assert.equal(
        (await prisma.product.findUniqueOrThrow({ where: { id: productId } }))
            .stock,
        3,
    );
    assert.deepEqual(concurrent[0], concurrent[1]);
    assert.deepEqual(
        await patch(express, order.id, 'cancelled', admin),
        concurrent[0],
    );

    const reactivated = await patch(laravel, order.id, 'confirmed', admin);
    assert.equal(reactivated.status, 200);
    assert.deepEqual(
        await patch(express, order.id, 'confirmed', admin),
        reactivated,
    );
    assert.equal(
        (await prisma.product.findUniqueOrThrow({ where: { id: productId } }))
            .stock,
        1,
    );
    assert.deepEqual(
        await patch(laravel, order.id, 'cancelled', admin),
        await patch(express, order.id, 'cancelled', admin),
    );
    await prisma.product.update({
        where: { id: productId },
        data: { stock: 1 },
    });
    assert.deepEqual(
        await patch(laravel, order.id, 'pending', admin),
        await patch(express, order.id, 'pending', admin),
    );
    assert.equal(
        (await prisma.order.findUniqueOrThrow({ where: { id: order.id } }))
            .status,
        'cancelled',
    );

    assert.deepEqual(
        await patch(laravel, deletedOrder.id, 'cancelled', admin),
        await patch(express, deletedOrder.id, 'cancelled', admin),
    );
    assert.deepEqual(
        await patch(laravel, deletedOrder.id, 'confirmed', admin),
        await patch(express, deletedOrder.id, 'confirmed', admin),
    );
    assert.deepEqual(
        await patch(laravel, order.id, 'bad', admin),
        await patch(express, order.id, 'bad', admin),
    );
    assert.deepEqual(
        await patch(laravel, 'bad-id', 'cancelled', admin),
        await patch(express, 'bad-id', 'cancelled', admin),
    );
    assert.deepEqual(
        await patch(laravel, randomUUID(), 'cancelled', admin),
        await patch(express, randomUUID(), 'cancelled', admin),
    );
    assert.deepEqual(
        await patch(laravel, order.id, 'cancelled', token(userId)),
        await patch(express, order.id, 'cancelled', token(userId)),
    );
    assert.deepEqual(
        await patch(laravel, order.id, 'cancelled', null),
        await patch(express, order.id, 'cancelled', null),
    );
    console.log(
        'Parallel cancellation: two 200 responses, stock restored once',
    );
    console.log(
        'Express/Laravel status parity: reactivation, deleted product, errors passed',
    );
} finally {
    for (const server of servers) server.kill();
    if (verified) {
        await prisma.orderItem.deleteMany({ where: { order: { userId } } });
        await prisma.order.deleteMany({ where: { userId } });
        await prisma.product.deleteMany({
            where: { id: { in: [productId, deletedProductId] } },
        });
        await prisma.user.deleteMany({
            where: { id: { in: [userId, adminId] } },
        });
    }
    await prisma.$disconnect();
}
