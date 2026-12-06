<?php

use App\Http\Controllers\AdminOrderController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);
Route::middleware(['api.auth', 'api.admin'])->group(function (): void {
    Route::post('/products', [ProductController::class, 'store']);
    Route::put('/products/{id}', [ProductController::class, 'update']);
    Route::delete('/products/{id}', [ProductController::class, 'destroy']);
});
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/orders', [OrderController::class, 'store'])->middleware('api.auth');
Route::get('/orders/my', [OrderController::class, 'mine'])->middleware('api.auth');
Route::get('/orders', [AdminOrderController::class, 'index'])->middleware(['api.auth', 'api.admin']);
Route::patch('/orders/{id}/status', [AdminOrderController::class, 'updateStatus'])->middleware(['api.auth', 'api.admin']);
