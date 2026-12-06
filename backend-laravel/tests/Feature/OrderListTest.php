<?php

namespace Tests\Feature;

use App\Auth\AccessToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderListTest extends TestCase
{
    private array $users = [];

    private array $tokens = [];

    private array $orders = [];

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('127.0.0.1', config('database.connections.pgsql.host'));
        $this->assertSame('mini_store_laravel_test', DB::selectOne('select current_database()')->current_database);
        DB::beginTransaction();
        config()->set('access-token.secret', bin2hex(random_bytes(32)));

        foreach (['alice' => 'USER', 'bob' => 'USER', 'empty' => 'USER', 'admin' => 'ADMIN'] as $name => $role) {
            $id = (string) Str::uuid();
            DB::table('User')->insert([
                'id' => $id, 'name' => $name, 'email' => $name.'-'.$id.'@example.com',
                'passwordHash' => 'test-only', 'role' => $role, 'createdAt' => now(),
            ]);
            $this->users[$name] = $id;
            $this->tokens[$name] = AccessToken::sign($id);
        }

        $productId = (string) Str::uuid();
        DB::table('Product')->insert([
            'id' => $productId, 'name' => 'Historic keyboard', 'price' => '49.90',
            'stock' => 1, 'category' => 'test', 'imageUrl' => 'https://example.com/keyboard.png',
            'createdAt' => now(), 'updatedAt' => now(),
        ]);
        $this->seedOrder('older', 'alice', 'pending', '49.90', '2026-01-01 12:00:00', $productId);
        $this->seedOrder('newer', 'alice', 'confirmed', '12.30', '2026-01-02 12:00:00', $productId);
        $this->seedOrder('bob', 'bob', 'pending', '10.00', '2026-01-02 12:00:00', $productId);
        DB::table('Product')->where('id', $productId)->delete();
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    private function seedOrder(string $key, string $owner, string $status, string $price, string $date, string $productId): void
    {
        $id = (string) Str::uuid();
        $this->orders[$key] = $id;
        DB::table('Order')->insert([
            'id' => $id, 'userId' => $this->users[$owner], 'name' => $owner,
            'phone' => '+994501234567', 'address' => 'Street', 'totalPrice' => $price,
            'status' => $status, 'createdAt' => $date,
        ]);
        DB::table('OrderItem')->insert([
            'id' => (string) Str::uuid(), 'orderId' => $id, 'productId' => $productId,
            'productName' => 'Historic keyboard', 'imageUrl' => 'https://example.com/keyboard.png',
            'quantity' => 1, 'unitPrice' => $price,
        ]);
    }

    public function test_users_only_see_their_own_orders_and_deleted_product_snapshot(): void
    {
        $this->getJson('/api/orders/my')->assertStatus(401)
            ->assertExactJson(['message' => 'Etibarlı giriş tokeni tələb olunur.']);
        DB::flushQueryLog();
        DB::enableQueryLog();
        $alice = $this->withToken($this->tokens['alice'])->getJson('/api/orders/my')
            ->assertOk()->json('orders');
        $itemQueries = array_filter(DB::getQueryLog(), fn (array $query): bool => str_contains($query['query'], '"OrderItem"'));
        DB::disableQueryLog();
        $this->assertCount(1, $itemQueries);
        $this->assertSame([$this->orders['newer'], $this->orders['older']], array_column($alice, 'id'));
        $this->assertSame('49.90', $alice[1]['totalPrice']);
        $this->assertSame('49.90', $alice[1]['items'][0]['unitPrice']);
        $this->assertSame('Historic keyboard', $alice[1]['items'][0]['productName']);
        $this->assertMatchesRegularExpression('/^2026-01-01T12:00:00\.000Z$/', $alice[1]['createdAt']);
        $this->assertSame([$this->orders['bob']], array_column(
            $this->withToken($this->tokens['bob'])->getJson('/api/orders/my')->assertOk()->json('orders'), 'id'
        ));
        $this->withToken($this->tokens['empty'])->getJson('/api/orders/my')
            ->assertOk()->assertExactJson(['orders' => []]);
    }

    public function test_admin_list_filters_sorts_and_paginates_in_database(): void
    {
        $this->flushHeaders()->getJson('/api/orders')->assertStatus(401)
            ->assertExactJson(['message' => 'Etibarlı giriş tokeni tələb olunur.']);
        $this->withToken($this->tokens['alice'])->getJson('/api/orders')->assertStatus(403)
            ->assertExactJson(['message' => 'Bu əməliyyat üçün ADMIN rolu tələb olunur.']);

        $admin = $this->tokens['admin'];
        $list = $this->withToken($admin)->getJson('/api/orders?status=pending&sortBy=totalPrice&sortOrder=desc&page=1&pageSize=1')
            ->assertOk()->assertJsonPath('total', 2)->assertJsonPath('page', 1)
            ->assertJsonPath('pageSize', 1)->json('orders');
        $this->assertCount(1, $list);
        $this->assertSame($this->orders['older'], $list[0]['id']);
        $this->assertSame('49.90', $list[0]['totalPrice']);
        $this->assertSame(['id', 'name', 'createdAt', 'totalPrice', 'status'], array_keys($list[0]));
        $this->withToken($admin)->getJson('/api/orders?status=pending&sortBy=totalPrice&sortOrder=desc&page=2&pageSize=1')
            ->assertJsonPath('total', 2)->assertJsonPath('orders.0.id', $this->orders['bob']);
        $this->withToken($admin)->getJson('/api/orders?status=cancelled')
            ->assertOk()->assertJsonPath('total', 0)->assertJsonPath('orders', []);
        $default = $this->withToken($admin)->getJson('/api/orders')->assertOk()
            ->assertJsonPath('total', 3)->json('orders');
        $this->assertSame($this->orders['older'], $default[2]['id']);
        $this->assertSame(max($this->orders['newer'], $this->orders['bob']), $default[0]['id']);
    }

    public function test_invalid_admin_query_matches_express_errors(): void
    {
        foreach ([
            ['unknown=1', 'Yalnız status, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.'],
            ['status=bad', 'status pending, confirmed, delivered və ya cancelled olmalıdır.'],
            ['sortBy=name', 'sortBy createdAt, totalPrice və ya status olmalıdır.'],
            ['sortOrder=up', 'sortOrder asc və ya desc olmalıdır.'],
            ['pageSize=101', 'pageSize 1–100 aralığında tam ədəd olmalıdır.'],
            ['page=0', 'page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.'],
            ['status=pending&status=confirmed', 'status pending, confirmed, delivered və ya cancelled olmalıdır.'],
        ] as [$query, $message]) {
            $this->withToken($this->tokens['admin'])->getJson('/api/orders?'.$query)
                ->assertStatus(400)->assertExactJson(['message' => $message]);
        }
    }
}
