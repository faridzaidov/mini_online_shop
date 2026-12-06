<?php

namespace App\Http\Requests;

use Illuminate\Http\Request;

class AdminOrderListQuery
{
    private const PARAMETERS = ['status', 'page', 'pageSize', 'sortBy', 'sortOrder'];

    private const STATUSES = ['pending', 'confirmed', 'delivered', 'cancelled'];

    private const SORT_FIELDS = ['createdAt', 'totalPrice', 'status'];

    public static function parse(Request $request): array
    {
        $query = self::withDuplicates($request);
        if (array_diff(array_keys($query), self::PARAMETERS)) {
            self::fail('Yalnız status, page, pageSize, sortBy və sortOrder parametrləri dəstəklənir.');
        }
        $status = $query['status'] ?? null;
        if ($status !== null && ! in_array($status, self::STATUSES, true)) {
            self::fail('status pending, confirmed, delivered və ya cancelled olmalıdır.');
        }
        $sortBy = $query['sortBy'] ?? 'createdAt';
        if (! in_array($sortBy, self::SORT_FIELDS, true)) {
            self::fail('sortBy createdAt, totalPrice və ya status olmalıdır.');
        }
        $sortOrder = $query['sortOrder'] ?? 'desc';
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

        return compact('status', 'page', 'pageSize', 'sortBy', 'sortOrder');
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

    private static function withDuplicates(Request $request): array
    {
        $query = $request->query();
        $seen = [];
        foreach (explode('&', $request->server('QUERY_STRING', '')) as $part) {
            if ($part === '') {
                continue;
            }
            $key = urldecode(explode('=', $part, 2)[0]);
            if (isset($seen[$key])) {
                $query[$key] = [];
            }
            $seen[$key] = true;
        }

        return $query;
    }

    private static function fail(string $message): never
    {
        abort(response()->json(['message' => $message], 400));
    }
}
