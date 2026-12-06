import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { randomUUID } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../backend/generated/prisma/client.js';

const rawUrl = process.env.TEST_DATABASE_URL;
assert.ok(
    rawUrl,
    'TEST_DATABASE_URL ayrıca lokal PostgreSQL bazasını göstərməlidir.',
);
const url = new URL(rawUrl);
const database = decodeURIComponent(url.pathname.slice(1));
assert.ok(['127.0.0.1', 'localhost', '::1'].includes(url.hostname));
assert.equal(database, 'mini_store_laravel_test');

const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: rawUrl }),
});
const ids = [randomUUID(), randomUUID(), randomUUID()];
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

async function start(command, args, cwd, env, port) {
    const child = spawn(command, args, {
        cwd,
        env: { ...process.env, ...env },
        stdio: 'ignore',
    });
    servers.push(child);
    const base = `http://127.0.0.1:${port}`;
    for (let attempt = 0; attempt < 50; attempt++) {
        if (child.exitCode !== null)
            throw new Error(`${cwd}: server başlamadı`);
        try {
            if ((await fetch(`${base}/api/health`)).ok) return base;
        } catch {
            // Server hələ hazır deyil.
        }
        await delay(100);
    }
    throw new Error(`${cwd}: server vaxtında başlamadı`);
}

async function response(base, path) {
    const result = await fetch(`${base}${path}`);
    return { status: result.status, body: await result.json() };
}

try {
    const [{ current_database: actual }] =
        await prisma.$queryRaw`SELECT current_database()`;
    assert.equal(actual, database);
    await prisma.product.count();
    verified = true;

    for (const [index, price, category] of [
        [0, '10.25', 'peripheral'],
        [1, '20.50', 'peripheral'],
        [2, '30.75', 'office'],
    ]) {
        await prisma.product.create({
            data: {
                id: ids[index],
                name: `Parity keyboard ${index}`,
                description: null,
                price,
                stock: 3 - index,
                category,
                imageUrl: 'https://example.com/product.png',
                createdAt: new Date('2026-01-01T00:00:00.000Z'),
                updatedAt: new Date('2026-01-01T00:00:00.000Z'),
            },
        });
    }

    const expressPort = await freePort();
    const laravelPort = await freePort();
    const express = await start(
        process.execPath,
        ['--import', 'tsx', 'src/index.ts'],
        new URL('../../backend/', import.meta.url),
        {
            DATABASE_URL: rawUrl,
            PORT: String(expressPort),
            RENDER: '',
        },
        expressPort,
    );
    const laravel = await start(
        '/opt/homebrew/opt/php@8.5/bin/php',
        ['artisan', 'serve', '--host=127.0.0.1', `--port=${laravelPort}`],
        new URL('../', import.meta.url),
        {
            DB_CONNECTION: 'pgsql',
            DB_HOST: '127.0.0.1',
            DB_PORT: String(url.port || 5432),
            DB_DATABASE: database,
            DB_USERNAME: decodeURIComponent(url.username),
            DB_PASSWORD: decodeURIComponent(url.password),
        },
        laravelPort,
    );

    const cases = {
        health: '/api/health',
        search: '/api/products?q=keyboard',
        escapedSearch: '/api/products?q=Parity%25',
        filter: '/api/products?category=peripheral&minPrice=10&maxPrice=25',
        sort: '/api/products?sortBy=price&sortOrder=desc',
        pagination: '/api/products?page=2&pageSize=1&sortBy=price',
        leadingZeroPage: '/api/products?page=02&pageSize=01',
        empty: '/api/products?q=not-found',
        detail: `/api/products/${ids[0]}`,
        badPage: '/api/products?page=0',
        badPageSize: '/api/products?pageSize=101',
        badSort: '/api/products?sortBy=id',
        badPrice: '/api/products?minPrice=no',
        unknownQuery: '/api/products?unknown=1',
        badId: '/api/products/invalid',
        missing: '/api/products/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    };

    for (const [name, path] of Object.entries(cases)) {
        const expected = await response(express, path);
        const actualResponse = await response(laravel, path);
        assert.deepEqual(
            actualResponse,
            expected,
            `${name}: Express və Laravel fərqlidir`,
        );
        console.log(`${name}: ${expected.status} — eyni cavab`);
    }
} finally {
    for (const child of servers) {
        if (child.exitCode === null) {
            child.kill();
            await once(child, 'exit');
        }
    }
    if (verified)
        await prisma.product.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
}
