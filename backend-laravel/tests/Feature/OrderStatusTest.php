<?php

namespace Tests\Feature;

use App\Auth\AccessToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderStatusTest extends TestCase
{
    private string $adminToken;

    private string $userToken;

    private string $userId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('127.0.0.1', config('database.connections.pgsql.host'));
        $this->assertSame('mini_store_laravel_test', DB::selectOne('select current_database()')->current_database);
        DB::beginTransaction();
        config()->set('access-token.secret', bin2hex(random_bytes(32)));
        foreach (['ADMIN', 'USER'] as $role) {
            $id = (string) Str::uuid();
            DB::table('User')->insert([
                'id' => $id, 'name' => $role, 'email' => strtolower($role).'-'.$id.'@example.com',
                'passwordHash' => 'test-only', 'role' => $role, 'createdAt' => now(),
            ]);
            $this->{strtolower($role).'Token'} = AccessToken::sign($id);
            if ($role === 'USER') {
                $this->userId = $id;
            }
        }
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    private function product(string $id, int $stock): void
    {
        DB::table('Product')->insert([
            'id' => $id, 'name' => 'Test product', 'price' => '49.90',
            'stock' => $stock, 'category' => 'test', 'imageUrl' => 'https://example.com/x.png',
            'createdAt' => now(), 'updatedAt' => now(),
        ]);
    }

    private function order(array $items, string $status = 'pending'): string
    {
        $id = (string) Str::uuid();
        DB::table('Order')->insert([
            'id' => $id, 'userId' => $this->userId, 'name' => 'Buyer',
            'phone' => '+994501234567', 'address' => 'Street', 'totalPrice' => '99.80',
            'status' => $status, 'createdAt' => now(),
        ]);
        foreach ($items as [$productId, $quantity]) {
            DB::table('OrderItem')->insert([
                'id' => (string) Str::uuid(), 'orderId' => $id,
                'productId' => $productId, 'productName' => 'Test product',
                'quantity' => $quantity, 'unitPrice' => '49.90',
            ]);
        }

        return $id;
    }

    private function change(string $id, string $status): array
    {
        return $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => $status])
            ->assertOk()->json('order');
    }

    public function test_status_change_cancel_repeat_and_reactivation(): void
    {
        $productId = (string) Str::uuid();
        $this->product($productId, 1);
        $id = $this->order([[$productId, 2]]);

        $confirmed = $this->change($id, 'confirmed');
        $this->assertSame(['id', 'name', 'createdAt', 'totalPrice', 'status'], array_keys($confirmed));
        $this->assertSame('99.80', $confirmed['totalPrice']);
        $this->assertSame(1, DB::table('Product')->where('id', $productId)->value('stock'));
        $this->assertSame('cancelled', $this->change($id, 'cancelled')['status']);
        $this->assertSame(3, DB::table('Product')->where('id', $productId)->value('stock'));
        $this->change($id, 'cancelled');
        $this->assertSame(3, DB::table('Product')->where('id', $productId)->value('stock'));
        $this->withToken($this->adminToken)->getJson('/api/orders?status=cancelled')
            ->assertJsonPath('orders.0.id', $id);
        $this->withToken($this->userToken)->getJson('/api/orders/my')
            ->assertJsonPath('orders.0.status', 'cancelled');

        $this->assertSame('delivered', $this->change($id, 'delivered')['status']);
        $this->assertSame(1, DB::table('Product')->where('id', $productId)->value('stock'));
        $this->change($id, 'delivered');
        $this->assertSame(1, DB::table('Product')->where('id', $productId)->value('stock'));
        $this->withToken($this->adminToken)->getJson('/api/orders?status=delivered')
            ->assertJsonPath('orders.0.status', 'delivered');
        $this->withToken($this->userToken)->getJson('/api/orders/my')
            ->assertJsonPath('orders.0.status', 'delivered');
    }

    public function test_missing_product_and_insufficient_stock_block_reactivation(): void
    {
        $productId = (string) Str::uuid();
        $this->product($productId, 0);
        $id = $this->order([[$productId, 1]], 'cancelled');
        $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'pending'])
            ->assertStatus(409)->assertExactJson([
                'message' => 'Məhsulun stoku sifarişi bərpa etmək üçün kifayət etmir.', 'productId' => $productId,
            ]);
        $this->assertSame('cancelled', DB::table('Order')->where('id', $id)->value('status'));

        DB::table('Product')->where('id', $productId)->delete();
        $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'confirmed'])
            ->assertStatus(409)->assertExactJson([
                'message' => 'Sifarişi bərpa etmək üçün lazım olan məhsul silinib.', 'productId' => $productId,
            ]);
        $this->assertSame('cancelled', DB::table('Order')->where('id', $id)->value('status'));
        $this->change($id, 'cancelled');

        $missingOrderProduct = (string) Str::uuid();
        $deletedOrder = $this->order([[$missingOrderProduct, 1]]);
        $this->assertSame('cancelled', $this->change($deletedOrder, 'cancelled')['status']);
    }

    public function test_failure_rolls_back_all_stock_and_status(): void
    {
        $first = '00000000-0000-0000-0000-000000000001';
        $second = 'ffffffff-ffff-ffff-ffff-ffffffffffff';
        $this->product($first, 1);
        $this->product($second, 2_147_483_647);
        $id = $this->order([[$first, 2], [$second, 1]]);
        $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'cancelled'])
            ->assertStatus(409)->assertExactJson([
                'message' => 'Məhsulun stoku icazə verilən həddi keçər.', 'productId' => $second,
            ]);
        $this->assertSame('pending', DB::table('Order')->where('id', $id)->value('status'));
        $this->assertSame(1, DB::table('Product')->where('id', $first)->value('stock'));
    }

    public function test_auth_validation_and_missing_order(): void
    {
        $id = (string) Str::uuid();
        $this->patchJson('/api/orders/'.$id.'/status', ['status' => 'cancelled'])
            ->assertStatus(401)->assertExactJson(['message' => 'Etibarlı giriş tokeni tələb olunur.']);
        $this->withToken($this->userToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'cancelled'])
            ->assertStatus(403)->assertExactJson(['message' => 'Bu əməliyyat üçün ADMIN rolu tələb olunur.']);
        $this->withToken($this->adminToken)->patchJson('/api/orders/not-uuid/status', ['status' => 'cancelled'])
            ->assertStatus(400)->assertExactJson(['message' => 'Sifariş ID-si UUID formatında olmalıdır.']);
        $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'unknown'])
            ->assertStatus(400)->assertExactJson(['message' => 'status pending, confirmed, delivered və ya cancelled olmalıdır.']);
        $this->withToken($this->adminToken)->patchJson('/api/orders/'.$id.'/status', ['status' => 'cancelled'])
            ->assertNotFound()->assertExactJson(['message' => 'Sifariş tapılmadı.']);
    }
}
