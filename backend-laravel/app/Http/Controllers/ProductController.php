<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductListQuery;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $options = ProductListQuery::parse($request);
        $query = Product::query();

        if ($options['category'] !== null) {
            $query->where('category', $options['category']);
        }
        if ($options['q'] !== null) {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $options['q']);
            $query->where('name', 'ilike', '%'.$escaped.'%');
        }
        if ($options['minPrice'] !== null) {
            $query->where('price', '>=', $options['minPrice']);
        }
        if ($options['maxPrice'] !== null) {
            $query->where('price', '<=', $options['maxPrice']);
        }

        $total = (clone $query)->count();
        $items = $query->orderBy($options['sortBy'], $options['sortOrder'])
            ->orderBy('id')->offset(($options['page'] - 1) * $options['pageSize'])
            ->limit($options['pageSize'])->get();

        return response()->json([
            'items' => ProductResource::collection($items)->resolve(),
            'total' => $total,
            'page' => $options['page'],
            'pageSize' => $options['pageSize'],
            'categories' => Product::query()->distinct()->orderBy('category')->pluck('category'),
        ]);
    }

    public function show(string $id): JsonResponse
    {
        if (! preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD', $id)) {
            return response()->json(['message' => 'Məhsul ID-si UUID formatında olmalıdır.'], 400);
        }

        $product = Product::find($id);
        if ($product === null) {
            return response()->json(['message' => 'Məhsul tapılmadı.'], 404);
        }

        return response()->json((new ProductResource($product))->resolve());
    }
}
