<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class ProductReadTest extends TestCase
{
    private const FIRST_ID = '11111111-1111-4111-8111-111111111111';

    private const SECOND_ID = '22222222-2222-4222-8222-222222222222';

    protected function setUp(): void
    {
        parent::setUp();

        $connection = config('database.connections.pgsql');
        $this->assertSame('127.0.0.1', $connection['host']);
        $this->assertSame('mini_store_laravel_test', DB::selectOne('select current_database()')->current_database);
        DB::beginTransaction();

        foreach ([
            [self::FIRST_ID, 'Test keyboard', '10.25'],
            [self::SECOND_ID, 'Test mouse', '20.50'],
        ] as [$id, $name, $price]) {
            DB::table('Product')->insert([
                'id' => $id,
                'name' => $name,
                'description' => null,
                'price' => $price,
                'stock' => 3,
                'category' => 'test-accessories',
                'imageUrl' => 'https://example.com/product.png',
                'createdAt' => '2026-01-01 00:00:00',
                'updatedAt' => '2026-01-01 00:00:00',
            ]);
        }
    }

    protected function tearDown(): void
    {
        DB::rollBack();
        parent::tearDown();
    }

    public function test_health_and_filtered_list(): void
    {
        $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok']);

        $this->getJson('/api/products?q=Test&category=test-accessories&minPrice=10&maxPrice=25&page=2&pageSize=1&sortBy=price&sortOrder=asc')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('page', 2)
            ->assertJsonPath('pageSize', 1)
            ->assertJsonPath('items.0.id', self::SECOND_ID)
            ->assertJsonPath('items.0.price', '20.50')
            ->assertJsonPath('categories.0', 'test-accessories');
    }

    public function test_detail_and_missing_product(): void
    {
        $this->getJson('/api/products/'.self::FIRST_ID)
            ->assertOk()
            ->assertJsonPath('price', '10.25')
            ->assertJsonPath('createdAt', '2026-01-01T00:00:00.000Z');

        $this->getJson('/api/products/invalid')
            ->assertStatus(400)
            ->assertExactJson(['message' => 'Məhsul ID-si UUID formatında olmalıdır.']);
        $this->getJson('/api/products/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')
            ->assertNotFound()
            ->assertExactJson(['message' => 'Məhsul tapılmadı.']);
    }

    #[DataProvider('invalidQueries')]
    public function test_invalid_list_query(string $query, string $message): void
    {
        $this->getJson('/api/products?'.$query)
            ->assertStatus(400)
            ->assertExactJson(['message' => $message]);
    }

    public static function invalidQueries(): array
    {
        return [
            ['page=0', 'page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.'],
            ['pageSize=101', 'pageSize 1–100 aralığında tam ədəd olmalıdır.'],
            ['sortBy=id', 'sortBy name, price, stock, category və ya createdAt olmalıdır.'],
            ['minPrice=no', 'Qiymət 0–9999999999.99 aralığında, ən çox iki onluq rəqəmlə yazılmalıdır.'],
            ['unknown=1', 'Yalnız q, category, minPrice, maxPrice, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.'],
        ];
    }
}
