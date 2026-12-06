<?php

namespace App\Http\Controllers;

use App\Http\Requests\ProductListQuery;
use App\Http\Requests\ProductWriteRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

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
        if (! self::validId($id)) {
            return response()->json(['message' => 'Məhsul ID-si UUID formatında olmalıdır.'], 400);
        }

        $product = Product::find($id);
        if ($product === null) {
            return response()->json(['message' => 'Məhsul tapılmadı.'], 404);
        }

        return response()->json((new ProductResource($product))->resolve());
    }

    public function store(ProductWriteRequest $request): JsonResponse
    {
        $product = new Product($request->productData());
        $product->id = (string) Str::uuid();
        $product->save();

        return response()->json((new ProductResource($product))->resolve(), 201);
    }

    public function update(ProductWriteRequest $request, string $id): JsonResponse
    {
        if (! self::validId($id)) {
            return response()->json(['message' => 'Məhsul ID-si UUID formatında olmalıdır.'], 400);
        }

        $input = $request->productData();
        $product = Product::find($id);
        if ($product === null) {
            return response()->json(['message' => 'Məhsul tapılmadı.'], 404);
        }

        $product->fill($input)->save();

        return response()->json((new ProductResource($product))->resolve());
    }

    public function destroy(string $id): JsonResponse|Response
    {
        if (! self::validId($id)) {
            return response()->json(['message' => 'Məhsul ID-si UUID formatında olmalıdır.'], 400);
        }

        if (Product::whereKey($id)->delete() === 0) {
            return response()->json(['message' => 'Məhsul tapılmadı.'], 404);
        }

        return response()->noContent();
    }

    private static function validId(string $id): bool
    {
        return (bool) preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD', $id);
    }
}
