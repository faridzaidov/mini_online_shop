<?php

namespace App\Orders;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateOrder
{
    public function run(string $userId, array $input): array
    {
        return DB::transaction(function () use ($userId, $input): array {
            $items = $input['items'];
            usort($items, fn (array $a, array $b): int => strcmp($a['productId'], $b['productId']));
            $total = '0.00';
            $snapshots = [];

            foreach ($items as ['productId' => $productId, 'quantity' => $quantity]) {
                $product = DB::selectOne('UPDATE "Product" SET "stock" = "stock" - ?, "updatedAt" = CURRENT_TIMESTAMP
                    WHERE "id" = ? AND "stock" >= ? RETURNING "name", "price", "imageUrl"',
                    [$quantity, $productId, $quantity]);
                if ($product === null) {
                    $exists = DB::table('Product')->where('id', $productId)->exists();
                    throw new OrderProductError($exists ? 409 : 404, $productId,
                        $exists ? 'Məhsulun stoku sifariş üçün kifayət etmir.' : 'Məhsul tapılmadı.');
                }
                $total = DB::selectOne('SELECT (?::numeric + ?::numeric * ?::integer)::numeric(30,2)::text AS total',
                    [$total, $product->price, $quantity])->total;
                $snapshots[] = [
                    'id' => (string) Str::uuid(), 'productId' => $productId,
                    'productName' => $product->name, 'imageUrl' => $product->imageUrl,
                    'quantity' => $quantity, 'unitPrice' => $product->price,
                ];
            }

            $order = Order::create([
                'id' => (string) Str::uuid(), 'userId' => $userId,
                'name' => $input['name'], 'phone' => $input['phone'],
                'address' => $input['address'], 'totalPrice' => $total,
            ]);
            foreach ($snapshots as $snapshot) {
                OrderItem::create(['orderId' => $order->id, ...$snapshot]);
            }

            return [
                'id' => $order->id, 'userId' => $userId, 'name' => $order->name,
                'phone' => $order->phone, 'address' => $order->address,
                'totalPrice' => $order->totalPrice, 'status' => 'pending',
                'createdAt' => $order->createdAt->utc()->format('Y-m-d\TH:i:s.v\Z'),
                'items' => array_map(fn (array $item): array => [
                    ...$item, 'unitPrice' => (string) $item['unitPrice'],
                ], $snapshots),
            ];
        });
    }
}
