<?php

namespace Tests\Feature;

use App\Auth\AccessToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderCreateTest extends TestCase
{
    private string $token;

    private string $first;

    private string $second;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame('127.0.0.1', config('database.connections.pgsql.host'));
        $this->assertSame('mini_store_laravel_test', DB::selectOne('select current_database()')->current_database);
        DB::beginTransaction();
        config()->set('access-token.secret', bin2hex(random_bytes(32)));
        $userId = (string) Str::uuid();
        DB::table('User')->insert([
            'id' => $userId, 'name' => 'Buyer', 'email' => $userId.'@example.com',
            'passwordHash' => 'test-only', 'role' => 'USER', 'createdAt' => now(),
        ]);
        $this->token = AccessToken::sign($userId);
        $this->first = $this->product('Keyboard', '49.90', 3, '00000000-0000-0000-0000-000000000001');
        $this->second = $this->product('Mouse', '12.50', 0, 'ffffffff-ffff-ffff-ffff-ffffffffffff');
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    private function product(string $name, string $price, int $stock, string $id): string
    {
        DB::table('Product')->insert([
            'id' => $id, 'name' => $name, 'price' => $price, 'stock' => $stock,
            'category' => 'test', 'imageUrl' => 'https://example.com/'.$name.'.png',
            'createdAt' => now(), 'updatedAt' => now(),
        ]);

        return $id;
    }

    private function body(array $items): array
    {
        return ['name' => ' Buyer ', 'phone' => '+994 50 123 45 67',
            'address' => ' Street ', 'items' => $items, 'totalPrice' => '0.01'];
    }

    public function test_success_uses_database_price_and_saves_snapshot(): void
    {
        $response = $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => $this->first, 'quantity' => 2],
        ]))->assertCreated()->assertJsonPath('order.status', 'pending')
            ->assertJsonPath('order.totalPrice', '99.80')
            ->assertJsonPath('order.items.0.unitPrice', '49.90');
        $order = $response->json('order');
        $this->assertSame('Buyer', $order['name']);
        $this->assertSame('Street', $order['address']);
        $this->assertSame(1, DB::table('Product')->where('id', $this->first)->value('stock'));
        $this->assertDatabaseHas('OrderItem', [
            'orderId' => $order['id'], 'productId' => $this->first,
            'productName' => 'Keyboard', 'quantity' => 2, 'unitPrice' => '49.90',
        ]);
        DB::table('Product')->where('id', $this->first)->delete();
        $this->assertDatabaseHas('OrderItem', [
            'orderId' => $order['id'], 'productId' => $this->first,
            'productName' => 'Keyboard', 'quantity' => 2, 'unitPrice' => '49.90',
        ]);
    }

    public function test_missing_stock_and_multi_product_rollback(): void
    {
        $before = DB::table('Order')->count();
        $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => $this->first, 'quantity' => 1],
            ['productId' => $this->second, 'quantity' => 1],
        ]))->assertStatus(409)->assertExactJson([
            'message' => 'Məhsulun stoku sifariş üçün kifayət etmir.', 'productId' => $this->second,
        ]);
        $this->assertSame(3, DB::table('Product')->where('id', $this->first)->value('stock'));
        $this->assertSame($before, DB::table('Order')->count());

        $missing = (string) Str::uuid();
        $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => $missing, 'quantity' => 1],
        ]))->assertNotFound()->assertExactJson(['message' => 'Məhsul tapılmadı.', 'productId' => $missing]);
    }

    public function test_auth_and_validation_match_express(): void
    {
        $body = $this->body([['productId' => $this->first, 'quantity' => 1]]);
        $this->postJson('/api/orders', $body)->assertStatus(401)
            ->assertExactJson(['message' => 'Etibarlı giriş tokeni tələb olunur.']);
        foreach ([
            ['name', '', 'Alıcının adı 1–100 simvol olmalıdır.'],
            ['phone', 'abc', 'Telefon nömrəsində 7–15 rəqəm olmalıdır.'],
            ['address', ' ', 'Ünvan boş ola bilməz.'],
            ['items', [], 'Sifarişdə ən azı bir məhsul olmalıdır.'],
        ] as [$field, $value, $message]) {
            $this->withToken($this->token)->postJson('/api/orders', [...$body, $field => $value])
                ->assertStatus(400)->assertExactJson(['message' => $message]);
        }
        $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => 'bad-id', 'quantity' => 1],
        ]))->assertStatus(400)->assertExactJson(['message' => '1-ci məhsulun productId dəyəri UUID olmalıdır.']);
        $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => $this->first, 'quantity' => 0],
        ]))->assertStatus(400)->assertExactJson(['message' => '1-ci məhsulun quantity dəyəri 1–2147483647 aralığında tam ədəd olmalıdır.']);
        $this->withToken($this->token)->postJson('/api/orders', $this->body([
            ['productId' => $this->first, 'quantity' => 1],
            ['productId' => strtoupper($this->first), 'quantity' => 1],
        ]))->assertStatus(400)->assertExactJson(['message' => 'Sifarişdə təkrar məhsul ID-si ola bilməz.']);
    }
}
