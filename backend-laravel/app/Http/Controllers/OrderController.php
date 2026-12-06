<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderCreateRequest;
use App\Http\Resources\MyOrderResource;
use App\Models\Order;
use App\Models\User;
use App\Orders\CreateOrder;
use App\Orders\OrderProductError;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function mine(Request $request): JsonResponse
    {
        $user = $request->attributes->get('authUser');
        assert($user instanceof User);

        $orders = Order::query()->select(['id', 'createdAt', 'status', 'totalPrice'])
            ->where('userId', $user->id)
            ->with(['items' => fn ($query) => $query->orderBy('productId')])
            ->orderByDesc('createdAt')->orderByDesc('id')->get();

        return response()->json(['orders' => MyOrderResource::collection($orders)->resolve()]);
    }

    public function store(OrderCreateRequest $request, CreateOrder $createOrder): JsonResponse
    {
        $user = $request->attributes->get('authUser');
        assert($user instanceof User);

        try {
            return response()->json(['order' => $createOrder->run($user->id, $request->orderData())], 201);
        } catch (OrderProductError $error) {
            return response()->json(['message' => $error->getMessage(), 'productId' => $error->productId], $error->status);
        }
    }
}
