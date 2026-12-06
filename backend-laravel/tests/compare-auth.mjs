import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../backend/generated/prisma/client.js';

const rawUrl = process.env.TEST_DATABASE_URL;
assert.ok(rawUrl, 'TEST_DATABASE_URL tələb olunur.');
const url = new URL(rawUrl);
assert.ok(['127.0.0.1', 'localhost', '::1'].includes(url.hostname));
assert.equal(
    decodeURIComponent(url.pathname.slice(1)),
    'mini_store_laravel_test',
);

const php = '/opt/homebrew/opt/php@8.5/bin/php';
const secret = randomBytes(32).toString('hex');
const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: rawUrl }),
});
const emailSuffix = randomUUID().slice(0, 8);
const ids = [];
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

async function api(base, path, body, token) {
    const result = await fetch(`${base}${path}`, {
        method: body ? 'POST' : 'GET',
        headers: {
            ...(body ? { 'content-type': 'application/json' } : {}),
            ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    return { status: result.status, body: await result.json() };
}

try {
    const [{ current_database: actual }] =
        await prisma.$queryRaw`SELECT current_database()`;
    assert.equal(actual, 'mini_store_laravel_test');
    await prisma.user.count();
    verified = true;

    const expressPort = await freePort();
    const laravelPort = await freePort();
    const express = await start(
        process.execPath,
        ['--import', 'tsx', 'src/index.ts'],
        new URL('../../backend/', import.meta.url),
        {
            DATABASE_URL: rawUrl,
            JWT_SECRET: secret,
            PORT: String(expressPort),
            RENDER: '',
        },
        expressPort,
    );
    const laravel = await start(
        php,
        ['artisan', 'serve', '--host=127.0.0.1', `--port=${laravelPort}`],
        new URL('../', import.meta.url),
        {
            DB_CONNECTION: 'pgsql',
            DB_HOST: '127.0.0.1',
            DB_PORT: String(url.port || 5432),
            DB_DATABASE: 'mini_store_laravel_test',
            DB_USERNAME: decodeURIComponent(url.username),
            DB_PASSWORD: decodeURIComponent(url.password),
            JWT_SECRET: secret,
        },
        laravelPort,
    );

    for (const [creator, reader, label] of [
        [laravel, express, 'Laravel → Express'],
        [express, laravel, 'Express → Laravel'],
    ]) {
        const email = `auth-${label.startsWith('Laravel') ? 'l' : 'e'}-${emailSuffix}@example.com`;
        const password = randomBytes(18).toString('hex');
        const registered = await api(creator, '/api/auth/register', {
            name: 'Parity User',
            email: email.toUpperCase(),
            password,
            role: 'ADMIN',
        });
        assert.equal(registered.status, 201);
        assert.equal(registered.body.user.role, 'USER');
        assert.equal(registered.body.user.email, email);
        assert.ok(!('passwordHash' in registered.body.user));
        ids.push(registered.body.user.id);

        const login = await api(reader, '/api/auth/login', { email, password });
        assert.equal(login.status, 200);
        assert.deepEqual(login.body.user, registered.body.user);
        assert.ok(!('passwordHash' in login.body.user));
        const duplicate = await api(reader, '/api/auth/register', {
            name: 'Again',
            email,
            password,
        });
        assert.equal(duplicate.status, 409);
        const wrong = await api(reader, '/api/auth/login', {
            email,
            password: 'incorrect-password',
        });
        assert.equal(wrong.status, 401);

        if (creator === laravel) {
            const laravelLogin = await api(laravel, '/api/auth/login', {
                email,
                password,
            });
            const accepted = await api(
                express,
                '/api/orders',
                null,
                laravelLogin.body.token,
            );
            assert.equal(accepted.status, 403); // Auth uğurludur; USER admin route-da rədd edilir.
        } else {
            const child = spawn(
                php,
                [
                    'artisan',
                    'test',
                    '--filter=test_express_token_is_accepted_by_test_only_route',
                ],
                {
                    cwd: new URL('../', import.meta.url),
                    env: {
                        ...process.env,
                        DB_USERNAME: decodeURIComponent(url.username),
                        AUTH_TEST_JWT_SECRET: secret,
                        EXPRESS_TEST_TOKEN: login.body.token,
                    },
                    stdio: 'ignore',
                },
            );
            const [code] = await once(child, 'exit');
            assert.equal(code, 0, 'Laravel Express tokenini qəbul etmədi.');
        }
        console.log(
            `${label}: qeydiyyat, giriş, 409, 401 və token uyğunluğu keçdi`,
        );
    }
} finally {
    for (const child of servers) {
        if (child.exitCode === null) {
            child.kill();
            await once(child, 'exit');
        }
    }
    if (verified) await prisma.user.deleteMany({ where: { id: { in: ids } } });
    await prisma.$disconnect();
}
