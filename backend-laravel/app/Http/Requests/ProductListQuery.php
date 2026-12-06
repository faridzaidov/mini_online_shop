<?php

namespace App\Http\Requests;

use Illuminate\Http\Request;

class ProductListQuery
{
    private const PARAMETERS = ['q', 'category', 'minPrice', 'maxPrice', 'page', 'pageSize', 'sortBy', 'sortOrder'];

    private const SORT_FIELDS = ['name', 'price', 'stock', 'category', 'createdAt'];

    public static function parse(Request $request): array
    {
        $query = $request->query();

        if (array_diff(array_keys($query), self::PARAMETERS) || self::hasDuplicates($request)) {
            self::fail('Yalnız q, category, minPrice, maxPrice, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.');
        }

        foreach (['q', 'category'] as $key) {
            if (isset($query[$key]) && (! is_string($query[$key]) || trim($query[$key]) === '' || str_contains($query[$key], "\0"))) {
                self::fail('q və category boş olmayan tək mətn dəyəri olmalıdır.');
            }
        }

        foreach (['minPrice', 'maxPrice'] as $key) {
            if (isset($query[$key]) && (! is_string($query[$key]) || ! preg_match('/^\d{1,10}(?:\.\d{1,2})?$/D', $query[$key]))) {
                self::fail('Qiymət 0–9999999999.99 aralığında, ən çox iki onluq rəqəmlə yazılmalıdır.');
            }
        }

        if (isset($query['minPrice'], $query['maxPrice']) && (float) $query['minPrice'] > (float) $query['maxPrice']) {
            self::fail('Minimum qiymət maksimum qiymətdən böyük ola bilməz.');
        }

        $sortBy = $query['sortBy'] ?? 'name';
        $sortOrder = $query['sortOrder'] ?? 'asc';
        if (! in_array($sortBy, self::SORT_FIELDS, true)) {
            self::fail('sortBy name, price, stock, category və ya createdAt olmalıdır.');
        }
        if (! in_array($sortOrder, ['asc', 'desc'], true)) {
            self::fail('sortOrder asc və ya desc olmalıdır.');
        }

        $page = self::positiveInteger($query['page'] ?? null, 1);
        $pageSize = self::positiveInteger($query['pageSize'] ?? null, 12);
        if ($pageSize === null || $pageSize > 100) {
            self::fail('pageSize 1–100 aralığında tam ədəd olmalıdır.');
        }
        if ($page === null || ($page - 1) > intdiv(9_007_199_254_740_991, $pageSize)) {
            self::fail('page müsbət tam ədəd olmalı və səhifələmə həddini aşmamalıdır.');
        }

        return [
            'q' => isset($query['q']) ? trim($query['q']) : null,
            'category' => $query['category'] ?? null,
            'minPrice' => $query['minPrice'] ?? null,
            'maxPrice' => $query['maxPrice'] ?? null,
            'page' => $page,
            'pageSize' => $pageSize,
            'sortBy' => $sortBy,
            'sortOrder' => $sortOrder,
        ];
    }

    private static function positiveInteger(mixed $value, int $default): ?int
    {
        if ($value === null) {
            return $default;
        }
        if (! is_string($value) || ! preg_match('/^\d+$/D', $value)) {
            return null;
        }
        $digits = ltrim($value, '0');
        if ($digits === '' || strlen($digits) > 16 || (strlen($digits) === 16 && strcmp($digits, '9007199254740991') > 0)) {
            return null;
        }

        return (int) $digits;
    }

    private static function hasDuplicates(Request $request): bool
    {
        $seen = [];
        foreach (explode('&', $request->server('QUERY_STRING', '')) as $part) {
            if ($part === '') {
                continue;
            }
            $key = urldecode(explode('=', $part, 2)[0]);
            if (isset($seen[$key])) {
                return true;
            }
            $seen[$key] = true;
        }

        return false;
    }

    private static function fail(string $message): never
    {
        abort(response()->json(['message' => $message], 400));
    }
}
