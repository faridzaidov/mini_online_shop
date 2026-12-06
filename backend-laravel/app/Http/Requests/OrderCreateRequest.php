<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class OrderCreateRequest extends FormRequest
{
    public function rules(): array
    {
        return [];
    }

    public function orderData(): array
    {
        if (! $this->isJson()) {
            self::fail('Sifariş məlumatı JSON obyekti olmalıdır.');
        }
        $body = json_decode($this->getContent());
        if (json_last_error() !== JSON_ERROR_NONE || ! is_object($body)) {
            self::fail('Sifariş məlumatı JSON obyekti olmalıdır.');
        }

        $name = self::text($body->name ?? null);
        $phone = self::text($body->phone ?? null);
        $address = self::text($body->address ?? null);
        if ($name === '' || mb_strlen($name, 'UTF-8') > 100) {
            self::fail('Alıcının adı 1–100 simvol olmalıdır.');
        }
        $digits = preg_replace('/\D/', '', $phone);
        if (strlen($phone) > 32 || ! preg_match('/^\+?[\d ()-]+$/D', $phone)
            || strlen($digits) < 7 || strlen($digits) > 15) {
            self::fail('Telefon nömrəsində 7–15 rəqəm olmalıdır.');
        }
        if ($address === '') {
            self::fail('Ünvan boş ola bilməz.');
        }
        if (! is_array($body->items ?? null) || count($body->items) === 0) {
            self::fail('Sifarişdə ən azı bir məhsul olmalıdır.');
        }

        $items = [];
        $seen = [];
        foreach ($body->items as $index => $item) {
            $position = $index + 1;
            if (! is_object($item) || ! is_string($item->productId ?? null)
                || ! preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iD', $item->productId)) {
                self::fail("{$position}-ci məhsulun productId dəyəri UUID olmalıdır.");
            }
            $quantity = $item->quantity ?? null;
            if ((! is_int($quantity) && (! is_float($quantity) || ! is_finite($quantity) || floor($quantity) !== $quantity))
                || $quantity < 1 || $quantity > 2_147_483_647) {
                self::fail("{$position}-ci məhsulun quantity dəyəri 1–2147483647 aralığında tam ədəd olmalıdır.");
            }
            $productId = strtolower($item->productId);
            if (isset($seen[$productId])) {
                self::fail('Sifarişdə təkrar məhsul ID-si ola bilməz.');
            }
            $seen[$productId] = true;
            $items[] = ['productId' => $productId, 'quantity' => (int) $quantity];
        }

        return compact('name', 'phone', 'address', 'items');
    }

    private static function text(mixed $value): string
    {
        return is_string($value) && ! str_contains($value, "\0") ? trim($value) : '';
    }

    private static function fail(string $message): never
    {
        abort(response()->json(['message' => $message], 400));
    }
}
