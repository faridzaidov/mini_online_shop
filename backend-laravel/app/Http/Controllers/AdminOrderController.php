<?php

namespace App\Http\Controllers;

use App\Http\Requests\AdminOrderListQuery;
use App\Http\Requests\OrderStatusRequest;
use App\Http\Resources\AdminOrderResource;
use App\Models\Order;
use App\Orders\OrderProductError;
use App\Orders\UpdateOrderStatus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminOrderController extends Controller
{
    public function updateStatus(OrderStatusRequest $request, UpdateOrderStatus $updateOrderStatus): JsonResponse
    {
        $change = $request->statusChange();
        try {
            $order = $updateOrderStatus->run($change['id'], $change['status']);
        } catch (OrderProductError $error) {
            return response()->json(['message' => $error->getMessage(), 'productId' => $error->productId], $error->status);
        }
        if ($order === null) {
            return response()->json(['message' => 'Sifariş tapılmadı.'], 404);
        }

        return response()->json(['order' => (new AdminOrderResource($order))->resolve()]);
    }

    public function index(Request $request): JsonResponse
    {
        $options = AdminOrderListQuery::parse($request);
        [$orders, $total] = DB::transaction(function () use ($options): array {
            $query = Order::query()->select(['id', 'name', 'createdAt', 'totalPrice', 'status']);
            if ($options['status'] !== null) {
                $query->where('status', $options['status']);
            }

            $orders = (clone $query)->orderBy($options['sortBy'], $options['sortOrder'])
                ->orderByDesc('id')->offset(($options['page'] - 1) * $options['pageSize'])
                ->limit($options['pageSize'])->get();

            return [$orders, $query->count()];
        });

        return response()->json([
            'orders' => AdminOrderResource::collection($orders)->resolve(),
            'total' => $total,
            'page' => $options['page'],
            'pageSize' => $options['pageSize'],
        ]);
    }
}
