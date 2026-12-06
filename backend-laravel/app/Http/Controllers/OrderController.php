<?php

namespace App\Http\Controllers;

use App\Http\Requests\OrderCreateRequest;
use App\Models\User;
use App\Orders\CreateOrder;
use App\Orders\OrderProductError;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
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
