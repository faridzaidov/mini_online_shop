<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderStatusRequest extends FormRequest
{
    public function rules(): array
    {
        return [];
    }

    public function statusChange(): array
    {
        $id = $this->route('id');
        if (! is_string($id) || ! preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD', $id)) {
            self::fail('Sifariş ID-si UUID formatında olmalıdır.');
        }

        $body = $this->isJson() ? json_decode($this->getContent()) : null;
        $status = is_object($body) ? ($body->status ?? null) : null;
        if (! in_array($status, ['pending', 'confirmed', 'delivered', 'cancelled'], true)) {
            self::fail('status pending, confirmed, delivered və ya cancelled olmalıdır.');
        }

        return compact('id', 'status');
    }

    private static function fail(string $message): never
    {
        abort(response()->json(['message' => $message], 400));
    }
}
