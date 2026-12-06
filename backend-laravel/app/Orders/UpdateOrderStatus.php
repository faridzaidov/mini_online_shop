<?php

namespace App\Orders;

use App\Models\Order;
use Illuminate\Support\Facades\DB;

class UpdateOrderStatus
{
    private const MAX_STOCK = 2_147_483_647;

    public function run(string $id, string $status): ?Order
    {
        return DB::transaction(function () use ($id, $status): ?Order {
            $order = Order::query()->lockForUpdate()->find($id);
            if ($order === null) {
                return null;
            }

            $wasCancelled = $order->status === 'cancelled';
            $willBeCancelled = $status === 'cancelled';
            if ($wasCancelled !== $willBeCancelled) {
                $this->adjustStock($id, $willBeCancelled);
            }

            $order->status = $status;
            $order->save();

            return $order;
        });
    }

    private function adjustStock(string $orderId, bool $restore): void
    {
        $items = DB::table('OrderItem')->where('orderId', $orderId)
            ->orderBy('productId')->get(['productId', 'quantity']);
        foreach ($items as $item) {
            $changed = $restore
                ? DB::update('UPDATE "Product" SET "stock" = "stock" + ?, "updatedAt" = CURRENT_TIMESTAMP
                    WHERE "id" = ? AND "stock" <= ?',
                    [$item->quantity, $item->productId, self::MAX_STOCK - $item->quantity])
                : DB::update('UPDATE "Product" SET "stock" = "stock" - ?, "updatedAt" = CURRENT_TIMESTAMP
                    WHERE "id" = ? AND "stock" >= ?',
                    [$item->quantity, $item->productId, $item->quantity]);
            if ($changed > 0) {
                continue;
            }

            $exists = DB::table('Product')->where('id', $item->productId)->exists();
            if ($restore && ! $exists) {
                continue;
            }
            $message = $restore
                ? 'Məhsulun stoku icazə verilən həddi keçər.'
                : ($exists
                    ? 'Məhsulun stoku sifarişi bərpa etmək üçün kifayət etmir.'
                    : 'Sifarişi bərpa etmək üçün lazım olan məhsul silinib.');
            throw new OrderProductError(409, $item->productId, $message);
        }
    }
}
