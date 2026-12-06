<?php

namespace Tests\Feature;

use App\Auth\AccessToken;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class ProductCrudTest extends TestCase
{
    private string $adminToken;

    private string $userToken;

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
        }
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    private static function product(): array
    {
        return [
            'name' => '  Keyboard  ', 'price' => '49.9', 'stock' => 3,
            'category' => '  accessories  ', 'description' => null,
            'imageUrl' => 'https://example.com/keyboard.png',
        ];
    }

    public function test_admin_crud_is_visible_in_catalogue(): void
    {
        $created = $this->withToken($this->adminToken)->postJson('/api/products', self::product())
            ->assertCreated()->json();
        $id = $created['id'];
        $this->assertSame('Keyboard', $created['name']);
        $this->assertSame('49.90', $created['price']);
        $this->assertSame('accessories', $created['category']);
        $this->assertIsString($created['createdAt']);
        $this->getJson('/api/products/'.$id)->assertOk()->assertExactJson($created);
        $this->getJson('/api/products?q=Keyboard')->assertJsonPath('items.0.id', $id);

        $updated = $this->withToken($this->adminToken)->putJson('/api/products/'.$id, [
            ...self::product(), 'name' => 'Mouse', 'price' => 5.2, 'description' => '',
        ])->assertOk()->json();
        $this->assertSame('5.20', $updated['price']);
        $this->assertSame('', $updated['description']);
        $this->getJson('/api/products/'.$id)->assertJsonPath('name', 'Mouse');
        $this->getJson('/api/products?q=Mouse')->assertJsonPath('items.0.id', $id);
        $this->getJson('/api/products?q=Keyboard')->assertJsonPath('total', 0);

        $this->withToken($this->adminToken)->delete('/api/products/'.$id)->assertNoContent();
        $this->getJson('/api/products/'.$id)->assertNotFound();
        $this->getJson('/api/products?q=Mouse')->assertJsonPath('total', 0);
    }

    public function test_all_write_routes_require_admin(): void
    {
        $id = (string) Str::uuid();
        foreach (['POST', 'PUT', 'DELETE'] as $method) {
            $path = $method === 'POST' ? '/api/products' : '/api/products/'.$id;
            $body = $method === 'DELETE' ? [] : self::product();
            $this->flushHeaders()->json($method, $path, $body)->assertStatus(401)
                ->assertHeader('WWW-Authenticate', 'Bearer')
                ->assertExactJson(['message' => 'Etibarlı giriş tokeni tələb olunur.']);
            $this->withToken($this->userToken)->json($method, $path, $body)
                ->assertStatus(403)
                ->assertExactJson(['message' => 'Bu əməliyyat üçün ADMIN rolu tələb olunur.']);
        }
    }

    public function test_validation_and_missing_products(): void
    {
        $id = $this->withToken($this->adminToken)->postJson('/api/products', self::product())
            ->assertCreated()->json('id');
        foreach ([
            ['name', ' ', 'Məhsul adı 1–100 simvol olmalıdır.'],
            ['price', '-1', 'Qiymət müsbət olmalı, tam hissəsi ən çox 10, onluq hissəsi isə ən çox 2 rəqəmdən ibarət olmalıdır.'],
            ['stock', -1, 'Stok 0–2147483647 aralığında tam ədəd olmalıdır.'],
            ['category', ' ', 'Kateqoriya boş ola bilməz.'],
            ['description', 7, 'Təsvir mətn və ya null olmalıdır.'],
            ['imageUrl', 'ftp://example.com/x', 'Şəkil linki düzgün HTTP və ya HTTPS ünvanı olmalıdır.'],
        ] as [$field, $value, $message]) {
            $body = [...self::product(), $field => $value];
            $this->withToken($this->adminToken)->postJson('/api/products', $body)
                ->assertStatus(400)->assertExactJson(['message' => $message]);
            $this->withToken($this->adminToken)->putJson('/api/products/'.$id, $body)
                ->assertStatus(400)->assertExactJson(['message' => $message]);
        }

        $missing = (string) Str::uuid();
        $this->withToken($this->adminToken)->putJson('/api/products/invalid', self::product())
            ->assertStatus(400)->assertExactJson(['message' => 'Məhsul ID-si UUID formatında olmalıdır.']);
        $this->withToken($this->adminToken)->delete('/api/products/invalid')
            ->assertStatus(400)->assertExactJson(['message' => 'Məhsul ID-si UUID formatında olmalıdır.']);
        $this->withToken($this->adminToken)->putJson('/api/products/'.$missing, self::product())
            ->assertNotFound()->assertExactJson(['message' => 'Məhsul tapılmadı.']);
        $this->withToken($this->adminToken)->delete('/api/products/'.$missing)
            ->assertNotFound()->assertExactJson(['message' => 'Məhsul tapılmadı.']);
    }
}
