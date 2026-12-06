<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProductWriteRequest extends FormRequest
{
    public function rules(): array
    {
        return [];
    }

    public function productData(): array
    {
        if (! $this->isJson()) {
            self::fail('Məhsul məlumatı JSON obyekti olmalıdır.');
        }
        $body = json_decode($this->getContent());
        if (json_last_error() !== JSON_ERROR_NONE) {
            self::fail('Sorğunun JSON formatı yanlışdır.');
        }
        if (! is_object($body)) {
            self::fail('Məhsul məlumatı JSON obyekti olmalıdır.');
        }

        $name = self::text($body->name ?? null);
        if ($name === '' || mb_strlen($name, 'UTF-8') > 100) {
            self::fail('Məhsul adı 1–100 simvol olmalıdır.');
        }

        $priceInput = $body->price ?? null;
        $price = is_int($priceInput) || is_float($priceInput)
            ? (string) $priceInput : self::text($priceInput);
        if (! preg_match('/^\d{1,10}(?:\.\d{1,2})?$/D', $price) || (float) $price <= 0) {
            self::fail('Qiymət müsbət olmalı, tam hissəsi ən çox 10, onluq hissəsi isə ən çox 2 rəqəmdən ibarət olmalıdır.');
        }

        $stock = $body->stock ?? null;
        if ((! is_int($stock) && (! is_float($stock) || ! is_finite($stock) || floor($stock) !== $stock))
            || $stock < 0 || $stock > 2_147_483_647) {
            self::fail('Stok 0–2147483647 aralığında tam ədəd olmalıdır.');
        }
        $stock = (int) $stock;

        $category = self::text($body->category ?? null);
        if ($category === '') {
            self::fail('Kateqoriya boş ola bilməz.');
        }

        $description = $body->description ?? null;
        if ($description !== null && (! is_string($description) || str_contains($description, "\0"))) {
            self::fail('Təsvir mətn və ya null olmalıdır.');
        }

        $imageUrl = self::text($body->imageUrl ?? null);
        $url = parse_url($imageUrl);
        if (! preg_match('/^https?:\/\//i', $imageUrl)
            || preg_match('/[\s\x00]/u', $imageUrl)
            || $url === false || ! isset($url['host'])
            || ! in_array(strtolower($url['scheme'] ?? ''), ['http', 'https'], true)
            || isset($url['user']) || isset($url['pass'])) {
            self::fail('Şəkil linki düzgün HTTP və ya HTTPS ünvanı olmalıdır.');
        }

        return compact('name', 'price', 'stock', 'category', 'description', 'imageUrl');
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
